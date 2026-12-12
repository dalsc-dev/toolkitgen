import fs from 'node:fs';
import path from 'node:path';

const DATE_MODIFIED = '2026-12-11T00:00:00Z';

const UPDATES_BATCH3_PART1 = {
  amsler_grid_macular: {
    name: 'Amsler Grid Central Vision Screen',
    title: 'Amsler Grid Central Vision Screen',
    description:
      'Perform a free browser Amsler grid central-vision check one eye at a time to observe wavy lines, blur, or scotomas safely at reading distance.',
    quickAnswer:
      'Use this interactive Amsler grid at normal reading distance (30–40 cm) while covering one eye at a time and fixating on the center dot. The 10-degree central visual field grid helps you notice wavy lines (metamorphopsia), missing squares (scotomas), or distorted boxes—always consult an ophthalmologist promptly if you detect new changes.',
    howTo: [
      {
        name: 'Put on your normal reading glasses or contact lenses',
        text: 'Always test with the optical correction you normally wear for reading at 30 to 40 cm (12 to 16 inches) in an evenly lit, glare-free room.',
      },
      {
        name: 'Position your eyes at reading distance from the grid',
        text: 'Sit roughly 35 cm from the display so the 10 cm x 10 cm grid subtends approximately 20 degrees of total visual angle (10 degrees in every direction from center).',
      },
      {
        name: 'Cover one eye completely without pressing on the eyelid',
        text: 'Hold a clean palm or eye occluder gently over your left eye first so your right eye evaluates the central visual field independently.',
      },
      {
        name: 'Fixate steadily on the central dot and observe the surrounding lines',
        text: 'Keep your gaze locked on the center dot without scanning around the edges. Notice whether any straight lines appear bent, wavy, grayed out, blurred, or missing.',
      },
      {
        name: 'Repeat for the other eye and note any new asymmetry',
        text: 'Switch hands to test your left eye separately, compare both eyes, and seek prompt dilated eye care if you observe new distortion or central dark patches.',
      },
    ],
    faq: [
      {
        q: 'What visual symptoms is an Amsler grid designed to help monitor?',
        a: 'The Amsler grid screens the central 10 degrees of visual field served by the macula. It helps patients notice metamorphopsia (straight lines appearing wavy, bowed, or pinched), micropsia or macropsia (squares looking shrunk or enlarged), and central scotomas (blurry, gray, or missing grid areas).',
      },
      {
        q: 'Why must I test one eye at a time instead of looking with both eyes open?',
        a: 'With both eyes open, your brain seamlessly fills in a small blind spot or distortion in one macula using the sharp image from the healthy fellow eye. Covering one eye removes binocular compensation so unilateral macular changes become noticeable immediately.',
      },
      {
        q: 'Does seeing wavy lines on an Amsler grid definitely mean I have macular degeneration?',
        a: 'No. While age-related macular degeneration (AMD) is the best-known reason doctors prescribe home Amsler monitoring, epiretinal membranes (macular pucker), central serous chorioretinopathy, diabetic macular edema, uncorrected astigmatism, or even dirty glasses can also distort grid lines. Only an eye doctor with Optical Coherence Tomography (OCT) can diagnose the cause.',
      },
      {
        q: 'How far away should I sit from the screen during the Amsler grid check?',
        a: 'Standard clinical Amsler cards measure 10 cm by 10 cm (20 x 20 squares of 5 mm each) viewed from roughly 30 to 35 cm (12 to 14 inches). At 30 cm, each 5 mm square subtends about 1 degree of visual angle, mapping the central 20 degrees centered on the fovea.',
      },
      {
        q: 'Should I use a black-on-white grid or a white-on-black dark-mode grid?',
        a: 'Marc Amsler originally designed both standard white-lines-on-black and black-lines-on-white charts. Some observers with mild glare sensitivity or early cataracts find high-contrast white lines on a black background easier to inspect, while others prefer black-on-white paper-like contrast; use the same polarity consistently when tracking over time.',
      },
      {
        q: 'How urgent is it if straight lines suddenly look wavy or a new dark spot appears?',
        a: 'Any sudden onset of new distortion, wavy doorframes, or a fresh central blank spot warrants urgent evaluation by an optometrist or retina specialist—ideally within 24 to 72 hours—because conditions like wet (neovascular) AMD respond best to early clinical treatment.',
      },
      {
        q: 'Can an online Amsler grid replace regular dilated eye exams or OCT scans?',
        a: 'No. A browser grid is strictly an educational self-observation aid and misses many early retinal changes before symptoms appear. Adults over 50, people with diabetes, and anyone with a family history of macular disease still need routine dilated exams and OCT imaging from a licensed eye care professional.',
      },
    ],
    related: [
      { id: 'visual_acuity_snellen', name: 'Snellen Visual Acuity Eye Chart' },
      { id: 'astigmatism_fan_chart', name: 'Astigmatism Fan Chart & Dial Test' },
      { id: 'contrast_sensitivity_function', name: 'Contrast Sensitivity Function Test' },
    ],
    articleHtml: `
<h2>How the Amsler Grid Maps the Central 10 Degrees of the Macula</h2>
<p>Introduced in 1947 by Swiss ophthalmologist <strong>Marc Amsler</strong>, the Amsler grid remains one of the simplest self-monitoring checks for the <strong>macula</strong>—the tiny central region of the retina (roughly 5.5 mm wide) responsible for sharp reading vision, facial recognition, and color detail. A classic clinical Amsler chart consists of a 10 cm × 10 cm square divided into a 20 × 20 matrix of 5 mm cells with a central fixation dot.</p>
<p>When held at a standard reading distance of <strong>30 cm</strong>, the trigonometry of visual angle gives <code>θ = 2 × arctan(5 / (2 × 300)) ≈ 0.95°</code>—meaning every individual square covers approximately <strong>1 degree of visual angle</strong>, and the entire grid spans 10 degrees radially around the fovea in every direction. Because macular fluid accumulation or retinal traction physically lifts or shifts photoreceptors out of their flat plane, parallel straight lines project onto displaced cones and are perceived immediately as bowed, wavy, or broken.</p>

<h2>Common Amsler Grid Findings &amp; Clinical Vocabulary</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Visual Observation</th>
        <th class="px-4 py-3">Clinical Term</th>
        <th class="px-4 py-3">Typical Next Step</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Straight lines look wavy, bent, or warped</td>
        <td class="px-4 py-3">Metamorphopsia</td>
        <td class="px-4 py-3">Schedule prompt dilated macular exam / OCT scan</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Missing, dark, or hazy patch near center</td>
        <td class="px-4 py-3">Central or Paracentral Scotoma</td>
        <td class="px-4 py-3">Seek prompt evaluation, especially if newly noticed</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Grid squares appear pinched or shrunk</td>
        <td class="px-4 py-3">Micropsia</td>
        <td class="px-4 py-3">Mention to optometrist/retina specialist for OCT check</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">All lines blur uniformly across the whole screen</td>
        <td class="px-4 py-3">Refractive Error / Dry Eye</td>
        <td class="px-4 py-3">Retest wearing clean reading glasses at 30–40 cm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Uniform, straight, sharp boxes in both eyes</td>
        <td class="px-4 py-3">No gross distortion noted</td>
        <td class="px-4 py-3">Continue routine periodic eye exams per doctor advice</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Why Fixation Stability &amp; Screen Scaling Matter</h2>
<p>Two common mistakes undermine home Amsler checks: letting your eyes wander around the grid, and viewing the chart without near-vision lenses. If you scan directly at a distorted region, you move your fovea onto the anomaly and lose the stable reference frame needed to see relative warping; always keep your gaze anchored on the central dot and judge the surrounding squares using your paracentral vision. Likewise, if your phone or monitor scales the grid much smaller than 10 cm wide, step slightly closer (or zoom to 100%) so the chart covers roughly 20 degrees of visual field rather than only the innermost 3 to 5 degrees.</p>

<h2>Medical Disclaimer, Accuracy Scope &amp; Limitations</h2>
<ul>
  <li><strong>Not a Medical Diagnosis:</strong> This browser Amsler grid is an educational visual-field observation utility only. It cannot diagnose, rule out, or track the microscopic layers of age-related macular degeneration, diabetic retinopathy, or glaucoma.</li>
  <li><strong>Perceptual Filling-In Limitation:</strong> The human visual cortex can unconsciously "fill in" small early scotomas across uniform grid patterns, meaning a normal-looking Amsler grid does not prove the retina is free of early disease.</li>
  <li><strong>Seek Prompt Professional Care for Sudden Changes:</strong> If you notice sudden new distortion, wavy vertical edges (such as doorframes or window blinds), flashes of light, a shower of new floaters, or a curtain-like shadow in your vision, contact an ophthalmologist or urgent eye clinic immediately.</li>
</ul>
`,
  },

  color_blindness_sim: {
    name: 'Color Blindness & WCAG Simulator',
    title: 'Color Blindness & WCAG Simulator',
    description:
      'Simulate protanopia, deuteranopia, tritanopia, and achromatopsia on uploaded images or UI designs to audit WCAG 2.1 color accessibility.',
    quickAnswer:
      'Preview how photographs, charts, and web UI mockups appear under protanopia, deuteranopia, tritanopia, anomalous trichromacy, and achromatopsia directly in your browser. Built on linear-RGB cone-response simulation matrices, this tool helps designers verify WCAG 2.1 Success Criterion 1.4.1 (Use of Color) locally without uploading confidential designs.',
    howTo: [
      {
        name: 'Upload a UI screenshot, chart, or photograph (or use a sample)',
        text: 'Select any PNG, JPEG, or WebP file from your device. Image pixel transforms execute locally on an HTML5 Canvas without sending files over the network.',
      },
      {
        name: 'Select each major color vision deficiency (CVD) filter',
        text: 'Switch between Deuteranopia (green-cone loss), Protanopia (red-cone loss), Tritanopia (blue-cone loss), and Achromatopsia (monochromacy) to inspect every affected palette.',
      },
      {
        name: 'Inspect status indicators, graphs, and interactive states',
        text: 'Check whether red/green error and success badges, line-chart series, heatmaps, and form validation borders remain distinguishable without relying on hue alone.',
      },
      {
        name: 'Verify luminance contrast alongside hue separation',
        text: 'Toggle monochromacy (achromatopsia) to confirm that text, icons, and adjacent data bars maintain clear light-vs-dark contrast even when all chroma disappears.',
      },
      {
        name: 'Fix failing UI patterns with redundant visual cues',
        text: 'Add explicit text labels, distinct icon shapes, dashed vs. solid chart strokes, or Okabe-Ito colorblind-safe palettes before shipping your interface.',
      },
    ],
    faq: [
      {
        q: 'Which type of color vision deficiency is most common in real-world users?',
        a: 'Red-green color vision deficiencies—especially deuteranomaly (shifted green-sensitive M-cones) and deuteranopia, followed by protanomaly and protanopia (L-cones)—account for the vast majority of inherited CVD cases. Inherited red-green CVD is X-linked and affects roughly 1 in 12 men (~8%) and 1 in 200 women (~0.5%) of Northern European ancestry, while blue-yellow tritanopia is much rarer and affects men and women equally.',
      },
      {
        q: 'How does browser color blindness simulation calculate altered colors?',
        a: 'Scientifically grounded simulators (such as Brettel 1997, Viénot 1999, and Machado 2009) first convert gamma-encoded sRGB pixels into linear RGB, transform them into LMS cone-excitation space (Long, Medium, Short wavelengths), project the missing or shifted cone axis onto the dichromatic confusion plane, and convert back to sRGB.',
      },
      {
        q: 'What does WCAG 2.1 Success Criterion 1.4.1 require for color accessibility?',
        a: 'WCAG 2.1 SC 1.4.1 (Level A, Use of Color) states that color must not be used as the only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element. For example, inline links without underlines must maintain at least a 3:1 contrast ratio against surrounding body text plus a non-color hover/focus indicator, and form errors must show an icon or clear text message alongside a red border.',
      },
      {
        q: 'Why do red-green traffic lights or red error text on dark backgrounds fail for protanopia?',
        a: 'In protanopia (missing L-cones), long-wavelength red light produces very weak luminance response, making saturated pure reds look much darker—almost muddy brown or near-black—compared to normal vision. Pure red text on a dark charcoal background can collapse to unreadable low contrast for protanopic users.',
      },
      {
        q: 'What is a reliable colorblind-safe palette for data visualizations and charts?',
        a: 'The Okabe-Ito qualitative palette (orange #E69F00, sky blue #56B4E9, bluish green #009E73, yellow #F0E442, blue #0072B2, vermilion #D55E00, reddish purple #CC79A7) and perceptually uniform colormaps like Viridis or Cividis preserve distinct hue and luminance ordering across protanopia, deuteranopia, and tritanopia.',
      },
      {
        q: 'Can this color blindness simulator diagnose whether I personally am color blind?',
        a: 'No. A simulator transforms images so people with typical trichromatic vision can preview CVD perception—it is not a clinical color-vision test. To screen your own color vision, take a calibrated Ishihara plate evaluation, Farnsworth D-15 arrangement test, or anomaloscope exam with an optometrist.',
      },
      {
        q: 'Why does my simulated preview differ slightly from another online color-blindness tool?',
        a: 'Tools differ depending on whether they apply Viénot/Brettel dichromacy projections versus Machado anomalous-trichromacy matrices, and whether they properly linearize sRGB gamma (~2.2) before matrix multiplication. Display white point, Night Shift, and wide-gamut P3 color profiles also shift perceived output slightly.',
      },
    ],
    related: [
      { id: 'contrast_sensitivity_function', name: 'Contrast Sensitivity Function Test' },
      { id: 'display_color_gamut_visualizer', name: 'Display Color Gamut Visualizer' },
      { id: 'monitor_gamma_calibrator', name: 'Monitor Gamma & Contrast Calibrator' },
    ],
    articleHtml: `
<h2>The Cone-Response Physics Behind Color Vision Deficiency Simulation</h2>
<p>Typical human trichromatic color vision depends on three classes of retinal cone photoreceptors sensitive to overlapping spectral bands: <strong>L-cones</strong> (long wavelengths, peaking around ~560 nm), <strong>M-cones</strong> (medium wavelengths, peaking around ~530 nm), and <strong>S-cones</strong> (short wavelengths, peaking around ~420 nm). Inherited color vision deficiency (CVD) occurs when one cone opsin gene is absent (<strong>dichromacy</strong>) or spectrally shifted closer to its neighbor (<strong>anomalous trichromacy</strong>).</p>
<p>Accurate browser simulation maps each pixel from gamma-compressed <strong>sRGB</strong> into linear light intensities, multiplies by a calibrated 3×3 <strong>LMS cone-response transformation</strong> (following foundational psychophysical models by Brettel et al. 1997, Viénot et al. 1999, and Machado et al. 2009), collapses or shifts the affected cone channel along its confusion axis, and re-encodes to sRGB for display. Skipping gamma linearization causes dark reds and greens to map to the wrong perceived brightness—especially for protanopia, where long-wavelength reds darken substantially.</p>

<h2>Color Vision Deficiency Types &amp; UI Risk Matrix</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">CVD Type</th>
        <th class="px-4 py-3">Affected Cone</th>
        <th class="px-4 py-3">Common Confusion Pairs</th>
        <th class="px-4 py-3">High-Risk UI Element</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Deuteranopia / Deuteranomaly</td>
        <td class="px-4 py-3">M-cone (green)</td>
        <td class="px-4 py-3">Red / green / brown / olive; blue / purple</td>
        <td class="px-4 py-3">Pass/fail badges, stock heatmaps, status dots</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Protanopia / Protanomaly</td>
        <td class="px-4 py-3">L-cone (red)</td>
        <td class="px-4 py-3">Red / dark gray / black; red / green / orange</td>
        <td class="px-4 py-3">Red error text on dark mode backgrounds</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Tritanopia / Tritanomaly</td>
        <td class="px-4 py-3">S-cone (blue)</td>
        <td class="px-4 py-3">Blue / green; yellow / light pink / white</td>
        <td class="px-4 py-3">Yellow warnings on white, teal vs. blue charts</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Achromatopsia</td>
        <td class="px-4 py-3">All cones (rod-only)</td>
        <td class="px-4 py-3">All hues of identical luminance</td>
        <td class="px-4 py-3">Low-luminance-contrast buttons and pie slices</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Practical WCAG 2.1 Design Fixes That Pass Every Simulation</h2>
<ul>
  <li><strong>Pair Hue With Shape or Pattern:</strong> Use checkmarks, warning triangles, and X icons inside status badges, and combine distinct dash patterns or direct end-of-line labels on multi-series charts so zero meaning depends on hue alone (WCAG 2.1 SC 1.4.1).</li>
  <li><strong>Separate Luminance, Not Just Hue:</strong> Enforce at least a <strong>4.5:1</strong> contrast ratio for body text and <strong>3:1</strong> for large text and interactive UI graphics (WCAG 2.1 SC 1.4.3 and 1.4.11). High luminance separation remains readable even under full achromatopsia.</li>
  <li><strong>Replace Red-Green Scales With Blue-Orange or Viridis:</strong> In dashboards, diff viewers, and financial tables, pairing blue (<code>#0072B2</code>) against orange/vermilion (<code>#D55E00</code>) preserves strong visual separation across protanopia and deuteranopia while keeping familiar semantic cues.</li>
</ul>

<h2>Scope &amp; Simulation Limitations</h2>
<p>Mathematical CVD filters model average dichromatic confusion axes on calibrated sRGB displays; real human perception varies with individual opsin peak shifts (mild vs. strong anomalous trichromacy), ambient lighting, and uncalibrated wide-gamut screens. Treat simulation as a fast pre-flight design audit—not a replacement for usability testing with real users or clinical optometric color-vision testing.</p>
`,
  },

  contrast_sensitivity_function: {
    name: 'Contrast Sensitivity Function Test',
    title: 'Contrast Sensitivity Function Test',
    description:
      'Measure your visual contrast sensitivity curve across spatial frequencies (cpd) using Gabor patches in your browser for educational screening.',
    quickAnswer:
      'Evaluate how well your eyes detect faint gray-on-gray sine-wave gratings (Gabor patches) across low, medium, and high spatial frequencies (cycles per degree). Unlike standard black-on-white Snellen charts, a Contrast Sensitivity Function (CSF) test reflects real-world twilight, fog, and glare vision—for educational screening only, not clinical diagnosis.',
    howTo: [
      {
        name: 'Calibrate your viewing distance and ambient room lighting',
        text: 'Sit roughly 60 to 100 cm from a clean, glare-free monitor in a dimly and evenly lit room, wearing your usual distance prescription glasses or contacts.',
      },
      {
        name: 'Disable Night Shift, dynamic contrast, and aggressive dimmers',
        text: 'Turn off OS warm-color overlays and automatic brightness so your display renders neutral linear mid-gray shades without banding.',
      },
      {
        name: 'Identify the orientation of each faint Gabor grating patch',
        text: 'Report whether the subtle striped pattern tilts left, right, vertical, or horizontal. The staircase lowers Michelson contrast as you answer accurately and raises it after misses.',
      },
      {
        name: 'Complete trials across multiple spatial frequencies (cpd)',
        text: 'Test coarse low-frequency bars (1–2 cpd), mid-frequency bars near peak human sensitivity (3–6 cpd), and fine high-frequency gratings (12–18 cpd).',
      },
      {
        name: 'Inspect your plotted inverted-U Contrast Sensitivity Function curve',
        text: 'Review your log contrast sensitivity thresholds across spatial frequencies and compare both eyes separately if you notice asymmetric haziness.',
      },
    ],
    faq: [
      {
        q: 'Why can someone have 20/20 Snellen vision yet struggle with night driving or fog?',
        a: 'Standard Snellen visual acuity measures only one extreme corner of human vision: resolving tiny high-frequency letters at nearly 100% black-on-white contrast. Real-world driving at dusk, reading low-contrast street signs, or spotting curbs in rain depends heavily on mid- and low-spatial-frequency contrast sensitivity, which can decline from early cataracts, corneal dry eye, or retinal changes even while 20/20 Snellen acuity stays intact.',
      },
      {
        q: 'What is Michelson contrast and how is Contrast Sensitivity calculated?',
        a: 'For periodic sine-wave gratings like Gabor patches, Michelson contrast is defined as C = (L_max - L_min) / (L_max + L_min), ranging from 0 (uniform gray) to 1.0 (full black-to-white). Contrast Sensitivity (CS) is simply the reciprocal of your detection threshold: CS = 1 / C_threshold. Detecting a 1% contrast patch (C = 0.01) yields CS = 100 (or log10 CS = 2.00).',
      },
      {
        q: 'What does spatial frequency (cycles per degree, cpd) mean?',
        a: 'One cycle equals one full dark-plus-light stripe pair. Cycles per degree (cpd) measures how many stripe pairs fit within 1 degree of your visual field at your viewing distance. Coarse bars (1.5 cpd) test large-object detection; fine stripes (12–18 cpd) approach the resolution limit measured by eye charts.',
      },
      {
        q: 'Why does the human Contrast Sensitivity Function form an inverted-U curve?',
        a: 'Normal photopic (daylight) human vision peaks around 3 to 6 cycles per degree—often reaching contrast sensitivity near 100 to 250—and rolls off at both extremes. High spatial frequencies roll off due to optical diffraction and cone spacing, while very low spatial frequencies roll off due to lateral inhibition in retinal ganglion cells.',
      },
      {
        q: 'Why do 8-bit monitors limit very high contrast sensitivity measurements?',
        a: 'A standard 8-bit sRGB display has only 256 discrete gray levels (0–255). Around mid-gray (level 128), a single ±1 step creates a minimum representable luminance step of roughly 0.7%–0.9% Michelson contrast (log CS ≈ 2.05) unless temporal/spatial dithering or a 10-bit pipeline is active. Healthy young observers can sometimes hit this 8-bit quantization floor at 3–6 cpd.',
      },
      {
        q: 'Which eye conditions commonly reduce contrast sensitivity?',
        a: 'Early cataracts (crystalline lens clouding), uncorrected refractive error, tear-film instability (dry eye), glaucoma, diabetic retinopathy, and optic neuritis can all depress specific bands of the CSF curve. Because many benign display settings also lower browser scores, consult an optometrist or ophthalmologist for clinical Pelli-Robson or CSV-1000 testing if you notice real-world hazy or faded vision.',
      },
      {
        q: 'How does this test relate to the clinical Pelli-Robson contrast chart?',
        a: 'A Pelli-Robson chart measures contrast threshold using constant-size letters of progressively lighter gray (roughly 0.5 to 2 cpd depending on distance), returning a single log CS score (normal adult scores typically range around 1.80 to 2.00+ log units). A multi-frequency Gabor CSF test maps sensitivity across several spatial scales simultaneously.',
      },
    ],
    related: [
      { id: 'visual_acuity_snellen', name: 'Snellen Visual Acuity Eye Chart' },
      { id: 'amsler_grid_macular', name: 'Amsler Grid Central Vision Screen' },
      { id: 'monitor_gamma_calibrator', name: 'Monitor Gamma & Contrast Calibrator' },
    ],
    articleHtml: `
<h2>What the Contrast Sensitivity Function (CSF) Measures</h2>
<p>Traditional eye charts measure <strong>visual acuity</strong>—the smallest black letter you can resolve against a bright white background—which evaluates only the high-spatial-frequency edge of human sight at maximum (~95%+) contrast. The <strong>Contrast Sensitivity Function (CSF)</strong> captures a far richer two-dimensional window of visual performance by measuring the faintest <strong>Michelson contrast</strong> (<code>C = (Lmax − Lmin) / (Lmax + Lmin)</code>) you can detect across multiple <strong>spatial frequencies</strong> measured in cycles per degree (<code>cpd</code>).</p>
<p>By plotting <code>log10(1 / C_threshold)</code> against spatial frequency, normal daytime (photopic) human vision forms a characteristic bandpass <strong>inverted-U curve</strong>: sensitivity climbs from coarse patterns at 1 cpd, peaks between <strong>3 and 6 cpd</strong> where retinal receptive fields are most finely tuned, and tapers steeply toward the acuity cutoff around 30 to 50 cpd. Using smoothly windowed <strong>Gabor patches</strong> (sine-wave gratings multiplied by a Gaussian envelope) prevents sharp square edges from leaking artificial high-frequency cues into low-frequency trials.</p>

<h2>Spatial Frequency Bands &amp; Everyday Visual Tasks</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Spatial Frequency Band</th>
        <th class="px-4 py-3">Typical Real-World Task</th>
        <th class="px-4 py-3">Typical Healthy Peak Range</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Low (1 – 2 cpd)</td>
        <td class="px-4 py-3">Spotting large curbs, stairs, road shadows, fog silhouettes</td>
        <td class="px-4 py-3">Moderate-high (log CS ~1.6 – 2.0)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Mid / Peak (3 – 6 cpd)</td>
        <td class="px-4 py-3">Facial expressions, twilight driving, low-contrast signage</td>
        <td class="px-4 py-3">Highest sensitivity (log CS ~1.9 – 2.3+)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Medium-High (9 – 12 cpd)</td>
        <td class="px-4 py-3">Reading medium print in dim indoor lighting</td>
        <td class="px-4 py-3">Rolling off (log CS ~1.3 – 1.8)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">High (18+ cpd)</td>
        <td class="px-4 py-3">Fine detail and high-contrast eye-chart letters (20/20 ≈ 30 cpd)</td>
        <td class="px-4 py-3">Steep roll-off (sensitive to refractive blur)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Display Hardware Constraints You Should Account For</h2>
<p>Measuring sub-1% luminance differences on a consumer screen introduces real hardware boundaries that clinical backlit wall charts avoid. Because standard 8-bit sRGB displays step in integer RGB increments around mid-gray (RGB 128), an uncalibrated gamma curve (for example, gamma 1.8 vs. 2.4) shifts true luminance contrast substantially, and glossy screen reflections wash out low-contrast troughs. Always verify mid-gray calibration with a gamma check and eliminate overhead window glare before interpreting small differences between sessions.</p>

<h2>Medical Disclaimer &amp; Measurement Limitations</h2>
<ul>
  <li><strong>Educational Self-Check Only:</strong> This browser CSF estimator is not an FDA-cleared clinical visual instrument and cannot diagnose cataracts, glaucoma, amblyopia, or retinal pathology.</li>
  <li><strong>8-Bit Quantization Ceiling:</strong> Without a calibrated 10-bit monitor and photometric luminance meter, very low contrast thresholds (&lt;0.8% Michelson contrast) hit display bit-depth quantization limits.</li>
  <li><strong>Viewing Distance Sensitivity:</strong> Moving 20% closer or farther shifts every target's actual spatial frequency in cycles per degree by 20%. Keep a steady measured distance across trials and consult a licensed optometrist or ophthalmologist if you experience persistent washed-out vision, halos around headlights, or worsening night driving confidence.</li>
</ul>
`,
  },

  duochrome_vision_balance: {
    name: 'Duochrome Red-Green Vision Test',
    title: 'Duochrome Red-Green Vision Test',
    description:
      'Run a browser red-green duochrome chromatic aberration check to understand over-minus vs. under-corrected refractive balance safely.',
    quickAnswer:
      'Compare black target rings or letters displayed side by side on pure red and pure green backgrounds while wearing your distance glasses or contacts. Based on longitudinal chromatic aberration of the human eye, this educational duochrome check illustrates whether focus sits slightly in front of, on, or behind the retina—never self-prescribe lenses from browser results.',
    howTo: [
      {
        name: 'Wear your current distance glasses or contact lenses',
        text: 'Put on the eyewear you want to observe (or test unaided if checking bare distance focus) in a dim, evenly lit room with low screen glare.',
      },
      {
        name: 'Sit at a consistent distance and cover one eye',
        text: 'Keep your eyes roughly 1 to 2 meters away for a distance-oriented check (or standard screen distance when checking computer glasses), and occlude one eye gently without pressing the lid.',
      },
      {
        name: 'Look briefly at the green side first, then the red side',
        text: 'Compare the crispness and blackness of the identical symbols inside the red panel versus the green panel without staring too long and triggering accommodation strain.',
      },
      {
        name: 'Note which side appears sharper or darker (or if both look equal)',
        text: 'Equal sharpness suggests balanced spherical focus for that viewing distance; sharper red points toward myopia/under-correction, while sharper green points toward hyperopia or over-minus.',
      },
      {
        name: 'Repeat for the other eye and share questions with your optometrist',
        text: 'Test your second eye separately and bring persistent imbalance symptoms—such as eye strain or distance blur—to a licensed optometrist for clinical refraction.',
      },
    ],
    faq: [
      {
        q: 'How does the red-green duochrome test work optically?',
        a: 'Human eye optics exhibit longitudinal chromatic aberration: shorter-wavelength green light (~535 nm) bends slightly more strongly than longer-wavelength red light (~620 nm), focusing roughly 0.50 diopters (D) further forward in the eye. When your eye is optimally focused for yellow (~570 nm), red focuses ~0.25 D behind the retina and green ~0.25 D in front, making both panels look equally sharp.',
      },
      {
        q: 'What does it mean if letters look sharper on the red side vs. the green side?',
        a: 'At distance viewing, sharper letters on the RED background indicate focal points sitting slightly in front of the retina (mild myopia or under-corrected nearsightedness, often remembered as "RAM — Red Add Minus"). Sharper letters on the GREEN background indicate focus sitting behind the retina (hyperopia or over-minused glasses, remembered as "GAP — Green Add Plus").',
      },
      {
        q: 'Why can the duochrome test work even for people who are red-green color blind?',
        a: 'Because the test relies on physical wavelength dispersion inside the cornea and crystalline lens—not on conscious hue naming. A red-green color-blind patient simply compares "left panel" versus "right panel" target sharpness, and the refractive chromatic difference still operates identically.',
      },
      {
        q: 'Why do letters often look sharper on red or green when sitting close to a laptop screen?',
        a: 'At a close computer distance (50 to 70 cm), your eye requires +1.50 to +2.00 diopters of near accommodation, and distance-corrected eyes naturally interact differently with screen wavelengths than at a clinical 6-meter (20-foot) exam lane. Viewing a laptop at arm length primarily reflects your near/intermediate focus balance, not a true far-distance clinical refraction.',
      },
      {
        q: 'Why do optometrists prefer leaving young patients slightly balanced or favoring red over green?',
        a: 'If a patient is over-minused (favoring green), their ciliary muscle constantly exerts extra accommodative effort to pull focus forward, causing headaches and eye fatigue. Optometrists carefully control accommodation during refraction so the final sphere leaves red and green balanced—or very slightly biased toward red—rather than over-minus.',
      },
      {
        q: 'Does monitor color gamut or OLED vs. LCD backlight affect a browser duochrome test?',
        a: 'Yes. Clinical duochrome projectors use narrowband optical filters matched precisely to ~535 nm (green) and ~620 nm (red) at equal photometric luminance. Consumer LED-backlit LCDs and OLEDs emit different spectral peaks and unequal brightness between pure RGB red (255,0,0) and green (0,255,0), which can skew perceived contrast.',
      },
      {
        q: 'Can I use this browser duochrome tool to order or adjust my eyeglass prescription?',
        a: 'No. Never alter or self-order a glasses or contact lens prescription based on an online screen check. Clinical refraction requires calibrated 6-meter optical lanes, astigmatism cylinder/axis refinement, binocular balance, and an ocular health exam by a licensed optometrist or ophthalmologist.',
      },
    ],
    related: [
      { id: 'visual_acuity_snellen', name: 'Snellen Visual Acuity Eye Chart' },
      { id: 'astigmatism_fan_chart', name: 'Astigmatism Fan Chart & Dial Test' },
      { id: 'pupillary_distance_cam', name: 'Pupillary Distance (PD) Measurement Tool' },
    ],
    articleHtml: `
<h2>Longitudinal Chromatic Aberration: The Physics of Red-Green Refraction</h2>
<p>Just like a glass prism disperses white sunlight into a spectrum, the cornea and crystalline lens of the human eye refract shorter wavelengths of light more strongly than longer wavelengths—an optical property known as <strong>longitudinal chromatic aberration (LCA)</strong>. Across the visible spectrum, pure green light (roughly <strong>535 nm</strong>) comes to focus approximately <strong>0.45 to 0.50 diopters (D)</strong> in front of pure red light (roughly <strong>620 nm</strong>).</p>
<p>Clinical optometrists harness this ~0.50 D chromatic interval as the final fine-tuning check during subjective refraction. Because the eye naturally focuses best for mid-spectrum yellow light (~570 nm), an ideally balanced spherical correction places the green focal plane roughly <code>0.25 D</code> in front of the retina and the red focal plane roughly <code>0.25 D</code> behind the retina. Both colors produce equal blur circles on the fovea, so black optotypes look equally crisp and dark against both backgrounds.</p>

<h2>Duochrome Balance Interpretation Guide (Distance Focus)</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Sharper / Darker Target Side</th>
        <th class="px-4 py-3">Focal Plane Position</th>
        <th class="px-4 py-3">Clinical Mnemonic</th>
        <th class="px-4 py-3">Typical Refractive Meaning</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Both Red &amp; Green Equal</td>
        <td class="px-4 py-3">Balanced on retina (~570 nm)</td>
        <td class="px-4 py-3">Endpoint reached</td>
        <td class="px-4 py-3">Well-balanced spherical power for viewing distance</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Red Side Sharper</td>
        <td class="px-4 py-3">Focus sits in front of retina</td>
        <td class="px-4 py-3">RAM (Red Add Minus)</td>
        <td class="px-4 py-3">Mild myopia / under-corrected minus lens</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Green Side Sharper</td>
        <td class="px-4 py-3">Focus sits behind retina</td>
        <td class="px-4 py-3">GAP (Green Add Plus)</td>
        <td class="px-4 py-3">Hyperopia / over-minus lens (can trigger eye strain)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Why Screen Distance &amp; Accommodation Change Browser Results</h2>
<p>In a clinical exam room, the duochrome chart sits at an optical infinity equivalent of <strong>6 meters (20 feet)</strong> so your focusing muscle (ciliary body) relaxes fully. When viewing a laptop monitor at 60 cm, your eyes naturally accommodate by about <code>1 / 0.60 m = +1.67 D</code>, and young eyes with active accommodation can effortlessly pull the green focal plane onto the retina during prolonged staring—creating a false "green looks sharper" impression. Stepping back 1.5 to 2 meters, glancing quickly from green to red, and testing each eye separately produces a cleaner educational demonstration.</p>

<h2>Medical Disclaimer &amp; Display Limitations</h2>
<ul>
  <li><strong>Educational Optical Demonstration Only:</strong> This browser tool illustrates chromatic refractive balance and is not a clinical refraction device. Never modify or order prescription eyewear from an online test.</li>
  <li><strong>Spectral &amp; Luminance Variance:</strong> Computer monitors vary widely in red vs. green subpixel peak wavelengths (especially wide-gamut OLED and QD-LED panels) and relative brightness, whereas clinical duochrome boxes equalize photometric luminance precisely.</li>
  <li><strong>Uncorrected Astigmatism &amp; Presbyopia:</strong> Significant uncorrected astigmatism or age-related presbyopia blurs targets on both panels simultaneously; schedule a comprehensive eye exam with a licensed optometrist if you experience chronic headaches, squinting, or distance blur.</li>
</ul>
`,
  },

  hearing_audiogram_test: {
    name: 'Online Hearing Audiogram Screen',
    title: 'Online Hearing Audiogram Screen',
    description:
      'Screen left and right ear pure-tone thresholds from 125 Hz to 8000 Hz in your browser with Web Audio API oscillators for educational review.',
    quickAnswer:
      'Screen your left and right ear hearing thresholds across standard pure-tone audiometry frequencies (250 Hz to 8000 Hz) using precision Web Audio API sine oscillators and stereo channel isolation. Start at low headphone volume (under 30%)—because consumer headphones are not SPL-calibrated, treat results as a relative educational ear-to-ear check, not clinical audiometry.',
    howTo: [
      {
        name: 'Start at low headphone volume (20%–30%) in a quiet room',
        text: 'Put on wired over-ear headphones (preferred over Bluetooth for flatter channel balance), disable spatial audio or EQ boosts, and lower system volume below 30% before playing any tone.',
      },
      {
        name: 'Verify left and right stereo channel orientation',
        text: 'Confirm the Left ear cup sits on your left ear and test a gentle mid-frequency 1000 Hz reference tone so your baseline comfort level is clearly audible but soft.',
      },
      {
        name: 'Sweep standard audiometric octave frequencies (250 Hz – 8000 Hz)',
        text: 'Adjust attenuation downward at each frequency until the pure tone sits right at your barely-audible threshold, testing 1000 Hz, 2000 Hz, 4000 Hz, 8000 Hz, 500 Hz, and 250 Hz.',
      },
      {
        name: 'Test left and right ears independently',
        text: 'Isolate the left ear (blue X in clinical convention) and right ear (red O) separately so subtle ear-to-ear asymmetries or high-frequency notches become visible.',
      },
      {
        name: 'Review the relative curve and consult an audiologist for asymmetry',
        text: 'Examine your plotted relative dB curve for high-frequency roll-off or left-right gaps, and book a calibrated sound-booth audiogram if you notice persistent muffling or unilateral loss.',
      },
    ],
    faq: [
      {
        q: 'Why can a browser hearing test not measure true clinical dB HL (Hearing Level)?',
        a: 'Clinical pure-tone audiometers are acoustically calibrated to ANSI S3.6 / ISO 389 standards using known reference headphones (such as TDH-39 or ER-3A insert earphones) inside a sound-treated booth where 0 dB HL maps to exact physical Sound Pressure Levels (dB SPL) at every frequency. Consumer headphones vary by 15 to 25 dB in sensitivity and frequency response, so a browser can only plot relative decibel attenuation (dBFS) rather than certified dB HL.',
      },
      {
        q: 'What frequencies are tested in a standard clinical audiogram?',
        a: 'Standard clinical air-conduction audiometry tests octave frequencies from 250 Hz to 8000 Hz (250, 500, 1000, 2000, 4000, and 8000 Hz), often adding inter-octave points at 3000 Hz and 6000 Hz because noise-induced hearing loss frequently creates a sharp "notch" centered right around 4000 Hz.',
      },
      {
        q: 'Why is the 4000 Hz (4 kHz) dip important when reviewing a hearing curve?',
        a: 'Because the human ear canal naturally resonates around 2.7 to 3.5 kHz, loud concerts, power tools, and firearm impulses deliver peak acoustic energy to the cochlear region tuned near 4000 Hz. A noticeable threshold dip at 4 kHz with better thresholds at 2 kHz and 8 kHz is a classic pattern associated with noise exposure that warrants clinical audiologist follow-up.',
      },
      {
        q: 'Why did my 250 Hz or 8000 Hz threshold look worse on cheap earbuds?',
        a: 'Loose-fitting earbuds leak low-frequency bass (250 Hz and below), while many consumer headphones have sharp treble resonance dips or peaks between 6 kHz and 10 kHz. Always test with snug, studio-neutral wired headphones and avoid concluding hearing loss from a single uncalibrated frequency dip.',
      },
      {
        q: 'How should I interpret a noticeable difference between my left and right ear?',
        a: 'First swap your headphones left-to-right to rule out a faulty speaker driver or imbalanced cable. If the exact same ear consistently requires noticeably more volume—especially if the change occurred suddenly—consult a physician or ENT specialist promptly, as sudden sensorineural hearing loss is a time-sensitive condition.',
      },
      {
        q: 'What hearing protection and volume safety rules should I follow during tone tests?',
        a: 'Always start with system volume low (20%–30%), never crank volume to maximum trying to hear an 8 kHz or 16 kHz tone (silent ultra-high frequencies can still drive dangerous SPL levels and distort drivers), and stop immediately if you feel ear fullness, discomfort, or ringing.',
      },
      {
        q: 'What is the difference between conductive and sensorineural hearing loss?',
        a: 'Conductive hearing loss blocks sound mechanically in the outer or middle ear (such as earwax impaction, fluid behind the eardrum, or ossicle stiffness) and is often treatable. Sensorineural hearing loss involves the inner-ear cochlear hair cells or auditory nerve. Differentiating them requires bone-conduction testing by a licensed audiologist—something headphones alone cannot perform.',
      },
    ],
    related: [
      { id: 'tinnitus_frequency_matcher', name: 'Tinnitus Frequency & Pitch Matcher' },
      { id: 'hearing_age_test', name: 'High-Frequency Hearing Age Test' },
      { id: 'spatial_audio_seal_tester', name: 'Headphone Seal & Bass Leakage Test' },
    ],
    articleHtml: `
<h2>How Pure-Tone Air-Conduction Screening Works in the Browser</h2>
<p>A clinical <strong>pure-tone audiogram</strong> plots the softest single-frequency sine wave a listener can detect across the primary speech and environmental hearing spectrum—typically <strong>250 Hz through 8000 Hz</strong>. Using the browser's <strong>Web Audio API</strong> (<code>OscillatorNode</code> + <code>StereoPannerNode</code> + logarithmic <code>GainNode</code>), this tool generates distortion-free sine waves routed strictly to either the left or right channel, letting you explore your relative frequency sensitivity curve and compare ear-to-ear symmetry without installing software.</p>
<p>Decibel attenuation follows a logarithmic amplitude scale: every <code>−6 dB</code> halves linear audio voltage (<code>gain = 10^(dB / 20)</code>), while every <code>−20 dB</code> reduces amplitude by a factor of ten. Because human auditory perception responds logarithmically to acoustic intensity—a relationship described by the <strong>ISO 226 equal-loudness contours</strong>—logarithmic dB steps feel perceptually uniform as you dial a tone down to your detection threshold.</p>

<h2>Speech Frequencies &amp; Audiometric Band Reference</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Frequency Band</th>
        <th class="px-4 py-3">Key Speech &amp; Everyday Sounds</th>
        <th class="px-4 py-3">Typical Real-World Clue if Reduced</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">250 – 500 Hz (Low)</td>
        <td class="px-4 py-3">Vowel fundamentals, voice warmth, distant traffic rumble</td>
        <td class="px-4 py-3">Voices sound thin or distant; muffled low bass</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">1000 – 2000 Hz (Mid)</td>
        <td class="px-4 py-3">Core vowel formants and voiced consonants (b, d, g, m, n)</td>
        <td class="px-4 py-3">Reduced overall loudness and phone call clarity</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">3000 – 4000 Hz (Presence)</td>
        <td class="px-4 py-3">Consonant intelligibility (p, k, t, ch, sh); noise-notch zone</td>
        <td class="px-4 py-3">"I hear people talking, but words sound mumbled in noise"</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">6000 – 8000 Hz (High)</td>
        <td class="px-4 py-3">Sibilants (s, f, th), bird song, subtle ambient air</td>
        <td class="px-4 py-3">Difficulty distinguishing "s" vs. "f" or soft whispers</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Why Headphone Frequency Response &amp; Room Noise Shape Results</h2>
<p>Even a quiet bedroom typically has <strong>30 to 40 dBA</strong> of background noise (refrigerators, HVAC airflow, distant street hum), which masks faint low-frequency test tones below 500 Hz far more strongly than an audiologist's <code>&lt; 15 dBA</code> sound-isolated booth. Simultaneously, consumer headphones rarely have a flat response: bass-heavy gaming headsets boost 125–250 Hz by +6 to +10 dB while dipping unpredictably at 4–8 kHz. Testing with closed-back studio headphones in a silent room—and verifying any ear-to-ear difference by reversing the headphones—eliminates most hardware artifacts.</p>

<h2>Hearing Safety, Medical Disclaimer &amp; Limitations</h2>
<ul>
  <li><strong>Volume Safety First:</strong> Always begin below 30% device volume and raise gain gently in small steps. Never push volume near 100% when testing high frequencies, as driver harmonic distortion or an accidental frequency jump can expose your ears to unsafe sound pressure levels.</li>
  <li><strong>Not Clinical Audiometry:</strong> Uncalibrated browser hardware cannot output ANSI S3.6 / ISO 389 certified dB HL values, nor can it test bone conduction or tympanometry.</li>
  <li><strong>When to See a Doctor Promptly:</strong> Seek prompt medical attention if you experience sudden hearing loss in one ear over hours or days, persistent one-sided ringing, dizziness/vertigo, or ear pain—and schedule a professional audiogram with a licensed audiologist for any ongoing speech-in-noise difficulty.</li>
</ul>
`,
  },
};

const toolsDir = path.resolve('src/content/tools');

for (const [slug, upd] of Object.entries(UPDATES_BATCH3_PART1)) {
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
console.log('Applied Batch 3 Part 1 (5 tools) successfully.');
