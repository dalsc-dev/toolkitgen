import fs from 'node:fs';
import path from 'node:path';

const UPDATES_PART1 = {
  pupillary_distance_cam: {
    name: 'Pupillary Distance (PD) Measurement Tool',
    title: 'Pupillary Distance (PD) Measurement Tool',
    description:
      'Measure binocular and monocular pupillary distance (PD) in millimeters using your webcam and a standard ISO 7810 ID-1 card (85.60 mm).',
    quickAnswer:
      'Pupillary distance (PD) is the center-to-center distance between your left and right pupils in millimeters, used to align optical lens centers for eyeglasses and VR headsets. Hold a standard 85.60 mm credit or ID card flat on your forehead, capture a level photo at arm length, and place markers on the card edges and both pupils.',
    howTo: [
      {
        name: 'Prepare a standard 85.60 mm reference card',
        text: 'Use any ISO/IEC 7810 ID-1 plastic card (bank card, transit card, or driver license) whose horizontal width is 85.60 mm. Cover sensitive numbers with tape if desired; images stay in local browser memory.',
      },
      {
        name: 'Position yourself in even front lighting',
        text: 'Face a window or diffused lamp so both pupils show clear contrast against the iris without heavy nose shadows or harsh specular glare.',
      },
      {
        name: 'Hold the card flat against your forehead',
        text: 'Press the long edge of the card horizontally against your brow just above the eyebrows, keeping the card in the same vertical plane as your eyes to minimize perspective distortion.',
      },
      {
        name: 'Look straight ahead at a distant target',
        text: 'Keep your camera at eye level roughly 40 to 60 cm away, stare at a point past the lens at least 3 meters away for distance PD, and capture a sharp, still frame.',
      },
      {
        name: 'Align the card width and pupil markers',
        text: 'Drag the reference calipers onto the exact left and right edges of the card, then center the left and right crosshairs on each pupil center (or corneal light reflex).',
      },
      {
        name: 'Repeat three times and average the reading',
        text: 'Capture three separate frames, discard any blurred shot, and take the median millimeter value. Compare distance PD against near PD (typically 2 to 4 mm narrower) before ordering lenses.',
      },
    ],
    faq: [
      {
        q: 'What is a typical adult pupillary distance (PD) range?',
        a: 'Most adults have a binocular distance PD between 54 mm and 74 mm, with common readings clustering around 60 to 65 mm. Children generally fall between 43 mm and 58 mm depending on age and craniofacial growth.',
      },
      {
        q: 'What is the difference between binocular PD and dual (monocular) PD?',
        a: 'Binocular PD is one total distance from the center of the right pupil to the center of the left pupil (for example, 63 mm). Monocular PD measures each eye separately from the center of the nasal bridge (for example, 31.0 mm OD and 32.0 mm OS), which matters most for progressive lenses and higher prescriptions.',
      },
      {
        q: 'How do I convert distance PD to near PD for reading glasses?',
        a: 'When eyes converge to read at roughly 40 cm, the visual axes move inward. Opticians commonly estimate near PD by subtracting 2 mm to 3 mm from distance PD (for example, 64 mm distance becomes approximately 61 to 62 mm near), though exact convergence varies by reading distance and interocular anatomy.',
      },
      {
        q: 'Why does holding the card too close to the camera cause a wrong PD?',
        a: 'Camera lenses project nearer objects larger in pixels. If the 85.60 mm card is held closer to the webcam than your corneal plane, the tool computes too many pixels per millimeter and underestimates your PD. Pressing the card flat on your forehead aligns both planes closely.',
      },
      {
        q: 'How accurate is a webcam PD measurement compared to an optician pupilometer?',
        a: 'With level framing, sharp focus, and a flat forehead card at 50 cm or farther, repeated webcam readings typically land within roughly 1 to 2 mm of a corneal-reflex pupilometer. For strong prescriptions (above +/- 4.00 D), high astigmatism, prism, or progressive multifocals, have an optician verify monocular PD in person.',
      },
      {
        q: 'Can I use this PD value to set lens spacing in a VR headset?',
        a: 'Yes. Virtual reality headsets such as Quest, Index, and PlayStation VR2 use distance interpupillary distance (IPD) in millimeters to match the optical sweet spot of each Fresnel or pancake lens to your eyes, reducing eye strain and edge blur.',
      },
    ],
    related: [
      { id: 'visual_acuity_snellen', name: 'Snellen Visual Acuity Test' },
      { id: 'astigmatism_fan_chart', name: 'Astigmatism Fan Chart Test' },
      { id: 'duochrome_vision_balance', name: 'Duochrome Red-Green Vision Test' },
    ],
    articleHtml: `
<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 mb-6">
  <strong>Informational Screening Notice:</strong> This pupillary distance estimator is for educational and personal reference only and is not a clinical optometry instrument or medical diagnosis. Consult a licensed optometrist or dispensing optician for formal spectacle fitting, especially for progressive lenses, prism corrections, or high refractive errors.
</div>

<h2>How Webcam Pupillary Distance Measurement Works</h2>
<p>Optical dispensing relies on aligning the optical center of each spectacle lens directly in front of the wearer's visual axis. When a lens optical center is misaligned horizontally from the pupil, the wearer looks through peripheral lens curvature and experiences unwanted prismatic effect described by <strong>Prentice's Rule</strong>:</p>
<p><code>Prism (&Delta;) = c (cm) &times; F (diopters)</code></p>
<p>Where <code>c</code> is the horizontal decentration in centimeters and <code>F</code> is the lens power along the horizontal meridian in diopters. A 2 mm (0.2 cm) error on a mild -1.00 D lens induces only 0.20 prism diopters—rarely noticeable—whereas the same 2 mm error on a -6.00 D lens induces 1.20 prism diopters, which can cause headaches, asthenopia, or double-vision fatigue.</p>

<h3>Reference Scaling via ISO/IEC 7810 ID-1 Geometry</h3>
<p>Because a standalone webcam image has no intrinsic physical scale, this tool calibrates pixel density using the internationally standardized <strong>ISO/IEC 7810 ID-1</strong> card width of <strong>85.60 mm</strong> (tolerance &plusmn;0.12 mm). Once you mark the left and right borders of the card in pixels (<code>W_card_px</code>) and the two pupil centers (<code>D_pupil_px</code>), the tool calculates binocular distance PD using direct proportional scaling:</p>
<p><code>PD (mm) = (D_pupil_px / W_card_px) &times; 85.60</code></p>
<p>If your nose bridge midpoint is marked, the left (OS) and right (OD) segments are scaled identically to yield monocular PD values. All image decoding and canvas math execute locally in browser memory; camera frames are never transmitted over the network.</p>

<h2>Normal Pupillary Distance Reference Ranges</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Group / Use Case</th>
        <th class="px-4 py-3">Typical Distance PD</th>
        <th class="px-4 py-3">Typical Near PD</th>
        <th class="px-4 py-3">Tolerance Guidance</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Adult Women (Typical)</td>
        <td class="px-4 py-3">57 – 65 mm</td>
        <td class="px-4 py-3">54 – 62 mm</td>
        <td class="px-4 py-3">&plusmn;1.5 mm for low single-vision</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Adult Men (Typical)</td>
        <td class="px-4 py-3">60 – 68 mm</td>
        <td class="px-4 py-3">57 – 65 mm</td>
        <td class="px-4 py-3">&plusmn;1.5 mm for low single-vision</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Broad Adult Range</td>
        <td class="px-4 py-3">54 – 74 mm</td>
        <td class="px-4 py-3">51 – 71 mm</td>
        <td class="px-4 py-3">Verify monocular if &gt; &plusmn;4.00 D</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Children &amp; Youth</td>
        <td class="px-4 py-3">43 – 58 mm</td>
        <td class="px-4 py-3">41 – 55 mm</td>
        <td class="px-4 py-3">Always confirm with pediatric optician</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">VR / AR Headset IPD</td>
        <td class="px-4 py-3">58 – 72 mm</td>
        <td class="px-4 py-3">Use distance PD</td>
        <td class="px-4 py-3">Match closest mechanical detent</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Perspective Error, and Limitations</h2>
<p>Three physical factors control measurement error when using a single 2D webcam frame:</p>
<ul>
  <li><strong>Plane Offset (Parallax):</strong> The frontal bone of the forehead sits slightly forward of the corneal apex on most faces, while resting a card beneath the nose places it slightly closer to the lens. At a short camera distance of 25 cm, even a 10 mm depth offset between card and cornea introduces a 4% scale error (about 2.5 mm on a 63 mm PD). Stepping back to 50–70 cm cuts that parallax error in half.</li>
  <li><strong>Near Convergence Bias:</strong> If you stare directly into a webcam lens 35 cm away while capturing the frame, your eyes converge slightly inward, producing a reading closer to your near PD than your true infinity distance PD. Looking over the top of the webcam at a wall or distant doorway keeps visual axes parallel.</li>
  <li><strong>Lens Barrel Distortion &amp; Pixel Resolution:</strong> Wide-angle laptop webcams exhibit slight barrel distortion near frame edges. Centering your face horizontally in the middle third of the frame and capturing at native 720p or 1080p resolution minimizes geometric skew.</li>
  <li><strong>Monocular Asymmetry:</strong> Many people have 0.5 mm to 2.0 mm asymmetry between right and left eyes relative to the nasal bridge. Binocular PD alone cannot capture asymmetry; opticians use a digital corneal-reflex pupilometer (CRP) under ANSI Z80.1 tolerances when fitting high-index or progressive lenses.</li>
</ul>

<h2>Who Should Use This Tool and Common Mistakes</h2>
<p>This utility is well suited for adults checking their approximate distance PD before adjusting a VR headset, verifying an existing eyeglasses prescription card, or estimating single-vision frame sizing. It is not a substitute for clinical fitting in children, progressive multifocal wearers, or anyone prescribed prismatic correction.</p>
<ul>
  <li><strong>Mistake 1 — Tilting the card:</strong> Rotating the card even 10 degrees reduces its projected horizontal pixel width by <code>1 - cos(10&deg;)</code> (~1.5%), inflating the calculated PD by ~1 mm.</li>
  <li><strong>Mistake 2 — Measuring while wearing existing glasses:</strong> Spectacle lenses magnify (plus power) or minify (minus power) the apparent eye spacing. Always remove glasses before capturing the frame.</li>
  <li><strong>Mistake 3 — Relying on a single photo:</strong> Small marker placement shifts of 1–2 pixels can swing the estimate by 0.5–1.0 mm. Taking three captures and using the median value gives far more repeatable results.</li>
  <li><strong>Mistake 4 — Confusing outer iris borders with pupil centers:</strong> Place crosshairs on the dark circular pupil center (or specular corneal reflex), never on the inner or outer edges of the colored iris.</li>
</ul>

<h3>Authoritative Standards Referenced</h3>
<ul>
  <li><strong>ISO/IEC 7810:</strong> Identification cards — Physical characteristics (ID-1 nominal dimensions 85.60 &times; 53.98 mm).</li>
  <li><strong>ANSI Z80.1:</strong> American National Standard for Ophthalmics — Prescription Dress Ophthalmic Lenses (horizontal decentration and prism tolerances).</li>
</ul>
`,
  },

  visual_acuity_snellen: {
    name: 'Snellen Visual Acuity Test',
    title: 'Snellen Eye Chart & Visual Acuity Test',
    description:
      'Screen distance visual acuity (20/20, 6/6, LogMAR) in your browser using a physically calibrated Snellen optotype chart with card scaling.',
    quickAnswer:
      'A Snellen visual acuity test estimates how clearly you resolve high-contrast letters at a standardized viewing distance, reported as 20/20 (US feet), 6/6 (metric meters), or 0.0 LogMAR. Calibrate screen scale with an 85.60 mm card, stand at the indicated viewing distance, cover one eye without pressing on it, and read downward until letters blur.',
    howTo: [
      {
        name: 'Calibrate physical screen scale first',
        text: 'Place an ISO 7810 ID-1 card (85.60 mm wide) against your monitor and adjust the calibration slider until the on-screen bar matches the card width exactly.',
      },
      {
        name: 'Set viewing distance and room lighting',
        text: 'Select a comfortable viewing distance (such as 2 m or 3 m) in the tool, measure it with a tape measure, and keep room lighting soft and even without glare on the display.',
      },
      {
        name: 'Test one eye at a time with habitual correction',
        text: 'Keep your usual distance glasses or contact lenses on if checking current prescription clarity. Gently cup one hand or an opaque card over the left eye without pressing on the eyelid.',
      },
      {
        name: 'Read each optotype row downward',
        text: 'Read the randomized Sloan letters from the top large row downward. Record the smallest line where you correctly identify more than half of the letters.',
      },
      {
        name: 'Switch eyes and log both readings',
        text: 'Cover the right eye and test the left eye with freshly randomized letters so memory does not inflate the score. Compare OD (right) and OS (left) acuity.',
      },
    ],
    faq: [
      {
        q: 'What does 20/20 (or 6/6) vision actually mean?',
        a: '20/20 means that at 20 feet you resolve an optotype whose strokes subtend 1 arcminute of visual angle—the same detail a standard reference eye resolves at 20 feet. In metric notation, 20/20 equals 6/6 (6 meters) and 0.00 LogMAR.',
      },
      {
        q: 'Why must I calibrate the screen with a physical card before testing?',
        a: 'CSS pixels do not map uniformly to millimeters across laptops, 4K monitors, and smartphones. Matching the calibration bar to an 85.60 mm card lets the browser compute true pixels-per-millimeter so every Snellen letter subtends the exact 5-arcminute height required at your chosen distance.',
      },
      {
        q: 'Should I wear my glasses or contact lenses during the chart test?',
        a: 'Wear your distance glasses or contacts to check whether your current prescription still delivers sharp acuity. Test uncorrected only if you want a rough baseline of unaided clarity.',
      },
      {
        q: 'Why does squinting make the bottom lines suddenly readable?',
        a: 'Squinting narrows the aperture in front of your pupil—creating a pinhole effect that restricts peripheral light rays and increases depth of focus. That masks refractive error (myopia, hyperopia, astigmatism), so keep both eyes relaxed and open during screening.',
      },
      {
        q: 'Does passing 20/20 mean my eyes are completely healthy?',
        a: 'No. A Snellen chart measures only high-contrast central spatial resolution. Conditions such as glaucoma, early macular degeneration, diabetic retinopathy, visual field loss, or binocular focusing issues can exist even with 20/20 central acuity.',
      },
      {
        q: 'How is LogMAR related to Snellen fractions?',
        a: 'LogMAR stands for the base-10 logarithm of the Minimum Angle of Resolution in arcminutes. 20/20 corresponds to MAR = 1.0 arcminute (LogMAR 0.00), 20/40 is MAR = 2.0 (LogMAR +0.30), and sharper-than-normal 20/15 is LogMAR -0.12.',
      },
    ],
    related: [
      { id: 'astigmatism_fan_chart', name: 'Astigmatism Fan Chart Test' },
      { id: 'amsler_grid_macular', name: 'Amsler Grid Macular Test' },
      { id: 'pupillary_distance_cam', name: 'Pupillary Distance (PD) Measurement Tool' },
    ],
    articleHtml: `
<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 mb-6">
  <strong>Clinical Screening Notice:</strong> This browser Snellen chart is an informational vision screener only and is not a clinical diagnosis, prescription check, or substitute for a comprehensive dilated eye examination. Consult a licensed optometrist or ophthalmologist for vision changes, headaches, or eye pain.
</div>

<h2>How the Snellen Optotype Geometry Works</h2>
<p>Introduced by Dutch ophthalmologist Herman Snellen in 1862 and modernized under <strong>ISO 8596</strong> and <strong>ETDRS / Sloan optotype</strong> geometry, distance visual acuity is defined by angular size on the retina rather than fixed letter height alone. A standard 20/20 (6/6) optotype is constructed on a <strong>5 &times; 5 unit grid</strong> where each stroke width subtends exactly <strong>1 arcminute (1/60 of a degree)</strong> and the full letter height subtends <strong>5 arcminutes</strong> at the testing distance.</p>
<p>The physical height <code>H</code> of a 20/20 letter at any viewing distance <code>D</code> (in millimeters) follows basic right-triangle trigonometry:</p>
<p><code>H_20/20 = 2 &times; D &times; tan(5 arcmin / 2) &approx; D &times; 0.0014544</code></p>
<p>At a classic clinical distance of 6 meters (6,000 mm), a 20/20 letter measures approximately <strong>8.73 mm</strong> tall. When scaled for a desktop or living-room screening distance of 3 meters (3,000 mm), the exact same angular demand corresponds to a letter height of <strong>4.36 mm</strong>. For larger rows such as 20/40 (MAR = 2 arcminutes), the physical letter height doubles to 8.73 mm at 3 meters.</p>

<h2>Snellen, Metric, Decimal, and LogMAR Equivalents</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">US Snellen (ft)</th>
        <th class="px-4 py-3">Metric (m)</th>
        <th class="px-4 py-3">Decimal</th>
        <th class="px-4 py-3">LogMAR</th>
        <th class="px-4 py-3">Letter Height at 3 m</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">20/15</td>
        <td class="px-4 py-3">6/4.5</td>
        <td class="px-4 py-3">1.33</td>
        <td class="px-4 py-3">-0.12</td>
        <td class="px-4 py-3">3.27 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">20/20</td>
        <td class="px-4 py-3">6/6</td>
        <td class="px-4 py-3">1.00</td>
        <td class="px-4 py-3">0.00</td>
        <td class="px-4 py-3">4.36 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">20/25</td>
        <td class="px-4 py-3">6/7.5</td>
        <td class="px-4 py-3">0.80</td>
        <td class="px-4 py-3">+0.10</td>
        <td class="px-4 py-3">5.45 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">20/30</td>
        <td class="px-4 py-3">6/9</td>
        <td class="px-4 py-3">0.67</td>
        <td class="px-4 py-3">+0.18</td>
        <td class="px-4 py-3">6.54 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">20/40</td>
        <td class="px-4 py-3">6/12</td>
        <td class="px-4 py-3">0.50</td>
        <td class="px-4 py-3">+0.30</td>
        <td class="px-4 py-3">8.73 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">20/100</td>
        <td class="px-4 py-3">6/30</td>
        <td class="px-4 py-3">0.20</td>
        <td class="px-4 py-3">+0.70</td>
        <td class="px-4 py-3">21.82 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">20/200</td>
        <td class="px-4 py-3">6/60</td>
        <td class="px-4 py-3">0.10</td>
        <td class="px-4 py-3">+1.00</td>
        <td class="px-4 py-3">43.63 mm</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Display Limits, and Clinical Limitations</h2>
<p>Browser-based acuity charts can approximate clinical angular scaling closely when calibrated carefully, yet several hardware and physiological limits remain:</p>
<ul>
  <li><strong>Pixel Quantization on Low-DPI Screens:</strong> A 5-unit Snellen stroke must render with crisp anti-aliased edges. At very short distances (under 1.5 m) on a low-density 1080p monitor, a 20/20 stroke may be fewer than 2 physical pixels wide, making letters harder or easier to resolve than printed optotypes. Standing 2.5 to 3 meters back on a high-DPI monitor reduces pixel quantization error.</li>
  <li><strong>Luminance &amp; Contrast Standardization:</strong> ISO 8596 specifies chart background luminance between 80 and 320 cd/m&sup2; and optotype contrast above 85%. Very dim screens, dark-room pupil dilation, or direct window glare lower effective acuity compared to an optometry lane.</li>
  <li><strong>Accommodation at Short Distances:</strong> Testing at 6 meters relaxes ocular accommodation almost completely. At 2 meters, the eye accommodates by 0.50 diopters, which can subtly mask mild hyperopia or alter blur perception compared to a 6-meter clinical lane.</li>
  <li><strong>Central Resolution Only:</strong> Visual acuity does not detect peripheral field constriction, elevated intraocular pressure, cataracts in early stages, or subtle macular distortion (which requires an Amsler grid and optical coherence tomography).</li>
</ul>

<h2>Who Should Use This Test and Common Mistakes</h2>
<p>Adults tracking whether their current eyeglasses still feel crisp at distance, or comparing right-eye vs left-eye clarity between routine exams, can use this calibrated chart as an educational self-check. Seek prompt professional care if you notice sudden blurring in one eye, wavy lines, eye pain, flashes, or new floaters.</p>
<ul>
  <li><strong>Mistake 1 — Skipping card calibration:</strong> Browser zoom (110%, 125%) and OS display scaling change rendered letter size dramatically. Always match the 85.60 mm card bar at 100% browser zoom first.</li>
  <li><strong>Mistake 2 — Pressing on the covered eye:</strong> Pushing gently against the eyelid temporarily deforms the cornea and blurs vision for 30 to 60 seconds when you switch eyes. Cup your palm lightly or hold a card in front of the eye instead.</li>
  <li><strong>Mistake 3 — Estimating distance by eye:</strong> Being 30 cm closer than the selected 2 m setting inflates apparent acuity by roughly one full line. Measure with a tape measure or known floor-tile spacing.</li>
  <li><strong>Mistake 4 — Memorizing rows:</strong> Always re-randomize letters before testing the second eye.</li>
</ul>

<h3>Authoritative Standards Referenced</h3>
<ul>
  <li><strong>ISO 8596:2017:</strong> Ophthalmic optics — Visual acuity testing — Standard and clinical optotypes and their presentation.</li>
  <li><strong>American Academy of Ophthalmology (AAO):</strong> Clinical visual acuity measurement principles and routine adult eye exam guidance.</li>
</ul>
`,
  },

  astigmatism_fan_chart: {
    name: 'Astigmatism Fan Chart Test',
    title: 'Astigmatism Test & Fan Dial Eye Chart',
    description:
      'Screen for directional blur and corneal astigmatism axes in your browser using a monocular sunburst fan dial and clock-face meridian test.',
    quickAnswer:
      'An astigmatism fan chart screens for directional refractive blur by displaying identical high-contrast black radial lines arranged every 15 or 30 degrees. Viewing one eye at a time from roughly 1 to 2 meters away, evenly focused eyes see every spoke equally dark and crisp, while uncorrected astigmatism makes one meridian appear darker or sharper than the perpendicular axis.',
    howTo: [
      {
        name: 'Set even room lighting and remove screen glare',
        text: 'Position your display at eye level in moderate, uniform room light so reflections do not brighten one side of the radial dial.',
      },
      {
        name: 'Sit 1 to 2 meters from the screen',
        text: 'Step back from the monitor so the radial spokes fall in relaxed distance focus rather than close reading accommodation.',
      },
      {
        name: 'Cover one eye gently without pressing on the lid',
        text: 'Test each eye separately (right eye OD, then left eye OS) because astigmatism magnitude and axis frequently differ between eyes.',
      },
      {
        name: 'Fixate on the center hub of the sunburst dial',
        text: 'Stare steadily at the central fixation dot rather than scanning along individual lines, and observe whether any pair of opposite spokes looks noticeably darker, sharper, or thicker than the rest.',
      },
      {
        name: 'Compare with and without your current glasses',
        text: 'If you wear toric contacts or glasses with a cylinder (CYL) correction, repeat the check wearing them; properly aligned correction should make all meridians look uniform.',
      },
    ],
    faq: [
      {
        q: 'What does it mean if one set of lines looks darker or sharper than the others?',
        a: 'Seeing one orientation of spokes darker and crisper while the perpendicular spokes look gray or smeared is a classic optical sign of uncorrected meridional blur (astigmatism). A licensed optometrist can confirm whether you have corneal or lenticular astigmatism and measure exact cylinder power and axis.',
      },
      {
        q: 'How do clock-face numbers on the dial relate to a glasses prescription axis?',
        a: 'In clinical optics, astigmatism axis runs from 1 to 180 degrees counterclockwise across the front of the eye. Each clock hour represents 30 degrees (for example, 3-to-9 o clock corresponds to 180 degrees horizontal, and 12-to-6 o clock corresponds to 90 degrees vertical). Note that the clearest spoke orientation is perpendicular to the blurred meridian.',
      },
      {
        q: 'Why can LCD or OLED subpixel layout affect a browser astigmatism test?',
        a: 'Monitor pixels are arranged in vertical RGB stripes (or triangular Pentile matrices on some OLEDs), which render horizontal and vertical lines slightly sharper than diagonal 45-degree lines. Viewing from 1.5 to 2 meters away on a high-DPI display minimizes subpixel aliasing.',
      },
      {
        q: 'Can I still have astigmatism if all lines on the fan chart look equal?',
        a: 'Yes. Low astigmatism (under 0.50 diopters), strong accommodation shifting the circle of least confusion onto the retina, or small pupil size in bright light can make all radial lines appear evenly sharp even when mild astigmatism is present.',
      },
      {
        q: 'Should I test with my glasses on or off?',
        a: 'Test both ways if you already wear glasses. Testing without glasses screens for natural meridional blur; testing with your glasses checks whether your current cylindrical correction balances every meridian uniformly.',
      },
      {
        q: 'What causes astigmatism—is it dangerous?',
        a: 'Most astigmatism is a benign, common variation in curvature of the cornea or crystalline lens (shaped slightly more like an oval than a sphere). However, rapidly changing or asymmetric astigmatism should always be evaluated by an eye doctor to rule out corneal ectasia such as keratoconus.',
      },
    ],
    related: [
      { id: 'visual_acuity_snellen', name: 'Snellen Visual Acuity Test' },
      { id: 'amsler_grid_macular', name: 'Amsler Grid Macular Test' },
      { id: 'duochrome_vision_balance', name: 'Duochrome Red-Green Vision Test' },
    ],
    articleHtml: `
<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 mb-6">
  <strong>Clinical Screening Notice:</strong> This astigmatism fan dial is an educational self-screening tool only and cannot diagnose astigmatism, determine a lens prescription, or rule out corneal disease. Consult an optometrist or ophthalmologist for an objective refraction and corneal topography check.
</div>

<h2>Optical Physics Behind the Astigmatism Fan Chart</h2>
<p>In a spherical eye without astigmatism, incoming parallel light rays from all orientations converge to a single focal point. In an astigmatic eye, two principal meridians—separated by 90 degrees—have different radii of curvature and therefore different refractive powers (measured in <strong>diopters, D</strong>). Instead of one focal point, light forms two perpendicular line foci separated along the optical axis, known as the <strong>Sturm's conoid</strong>.</p>
<p>When you view a high-contrast radial sunburst chart (also called a Lancaster-Regan dial or clock dial), whichever spoke orientation matches the focal line closest to your retina appears dark, crisp, and well-defined. Spokes aligned with the perpendicular meridian fall further from the retina and smear across adjacent background pixels, looking lighter gray, fuzzy, or slightly doubled.</p>

<h3>Meridian Orientation and Prescription Axis</h3>
<p>Standard ophthalmic notation specifies the cylinder axis from <strong>1&deg; to 180&deg;</strong> using the TABO convention viewed facing the patient:</p>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Astigmatism Pattern</th>
        <th class="px-4 py-3">Steepest Corneal Meridian</th>
        <th class="px-4 py-3">Minus Cylinder Axis</th>
        <th class="px-4 py-3">Common Visual Symptoms</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">With-the-Rule (WTR)</td>
        <td class="px-4 py-3">Vertical (~90&deg;)</td>
        <td class="px-4 py-3">180&deg; &plusmn; 20&deg;</td>
        <td class="px-4 py-3">Horizontal glare streaks, squinting at text</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Against-the-Rule (ATR)</td>
        <td class="px-4 py-3">Horizontal (~180&deg;)</td>
        <td class="px-4 py-3">90&deg; &plusmn; 20&deg;</td>
        <td class="px-4 py-3">Vertical ghosting on bright letters/signs</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Oblique Astigmatism</td>
        <td class="px-4 py-3">Diagonal (~45&deg; or ~135&deg;)</td>
        <td class="px-4 py-3">30&deg;–60&deg; or 120&deg;–150&deg;</td>
        <td class="px-4 py-3">Tilted blur, higher night-driving starbursts</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Display Artifacts, and Limitations</h2>
<p>Clinical optometrists fog the eye slightly with plus lenses during a fan-dial refraction so both focal lines sit in front of the retina before measuring cylinder power with a Jackson Cross Cylinder (JCC). Without clinical fogging lenses, an unassisted browser check has important limitations:</p>
<ul>
  <li><strong>Accommodation Masking:</strong> Young adults with flexible accommodation can instinctively focus on the circle of least confusion midway between the two focal lines, making all spokes appear roughly equal despite moderate astigmatism.</li>
  <li><strong>Subpixel Aliasing on Displays:</strong> Horizontal (0&deg;) and vertical (90&deg;) strokes align cleanly with rectangular LCD pixel grids, while 30&deg; and 60&deg; lines rely on grayscale anti-aliasing. If diagonal spokes look slightly softer at close range, step back to at least 1.5–2 meters or rotate a phone/tablet 45 degrees: true ocular astigmatism stays fixed to your eye's meridian, whereas a screen artifact rotates with the device.</li>
  <li><strong>Viewing Angle &amp; Head Tilt:</strong> Tilting your head shifts your eye's axis relative to the chart. Keep your head level and centered directly opposite the dial.</li>
  <li><strong>Irregular Astigmatism:</strong> Conditions like keratoconus, corneal scarring, or dry-eye tear-film breakup distort multiple meridians unevenly and cannot be quantified by a simple clock dial.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>This test is helpful for anyone noticing nighttime headlight streaking, eye strain after reading fine text, or suspected blur with an aging pair of toric glasses or contact lenses. Pair it with the Snellen Visual Acuity Test and Amsler Grid for a broader educational baseline before your next optometry visit.</p>
<ul>
  <li><strong>Mistake 1 — Testing with both eyes open:</strong> Your dominant eye can compensate for meridional blur in the weaker eye. Always test right and left eyes separately.</li>
  <li><strong>Mistake 2 — Standing too close to the monitor:</strong> Close viewing exaggerates screen pixel jaggies and engages near accommodation.</li>
  <li><strong>Mistake 3 — Confusing dry eye for permanent astigmatism:</strong> An unstable tear film causes transient directional smearing that clears immediately after a few full blinks. Blink naturally before judging contrast.</li>
  <li><strong>Mistake 4 — Tilting the head during testing:</strong> Keep ears level so horizontal and vertical meridians match true anatomical orientation.</li>
</ul>

<h3>Authoritative Standards Referenced</h3>
<ul>
  <li><strong>American Optometric Association (AOA):</strong> Clinical Practice Guideline — Care of the Patient with Astigmatism.</li>
  <li><strong>ISO 8429:</strong> Optics and optical instruments — Ophthalmics — Graduated dial scale (TABO 0&deg;–180&deg; axis standard).</li>
</ul>
`,
  },

  flicker_fusion_threshold: {
    name: 'Critical Flicker Fusion (CFF) Eye Test',
    title: 'Critical Flicker Fusion (CFF) Eye Test',
    description:
      'Measure your visual Critical Flicker Fusion (CFF) threshold in Hz using your browser display refresh rate to explore temporal visual sensitivity.',
    quickAnswer:
      'Critical Flicker Fusion (CFF) is the frequency in Hertz (Hz) at which an intermittent flashing light stops looking flickery and fuses into a steady glow. Select a safe low-contrast or standard stimulus, slowly raise the alternation frequency within your monitor refresh limit, and record the Hz value where perceived shimmer disappears.',
    howTo: [
      {
        name: 'Verify your monitor actual refresh rate first',
        text: 'A browser display can only toggle luminance at integer subdivisions of its hardware refresh rate (for example, up to 30 Hz on a 60 Hz panel or 60 Hz on a 120 Hz panel). Confirm your display Hz before testing.',
      },
      {
        name: 'Set steady ambient lighting and screen brightness',
        text: 'Because CFF increases with luminance (the Ferry-Porter law), keep room lighting and monitor brightness constant if you plan to compare readings across sessions.',
      },
      {
        name: 'Read the photosensitivity safety notice',
        text: 'Do not run flashing visual tests if you have photosensitive epilepsy, migraine aura triggered by strobe light, or unexplained visual discomfort.',
      },
      {
        name: 'Sweep upward from visible flicker to steady fusion',
        text: 'Start at a clearly flickering frequency (around 15–20 Hz), focus steadily on the center target, and increase frequency in small steps until the shimmer merges into uniform light (ascending threshold).',
      },
      {
        name: 'Sweep downward and average both thresholds',
        text: 'Start above fusion and decrease frequency until shimmer just reappears (descending threshold). Average 3 ascending and 3 descending trials for a more stable CFF estimate.',
      },
    ],
    faq: [
      {
        q: 'What is a typical human Critical Flicker Fusion (CFF) range?',
        a: 'Under moderate indoor luminance on a standard display, healthy adults typically report CFF between roughly 35 Hz and 55 Hz for central foveal viewing, though bright wide-field LEDs or peripheral vision can push flicker sensitivity above 60 Hz.',
      },
      {
        q: 'Why can a 60 Hz monitor not measure a 50 Hz flicker threshold accurately?',
        a: 'A 60 Hz display updates once every 16.67 ms. To show a complete light-dark cycle requires at least two frames (1 on, 1 off), capping true square-wave flicker at 30 Hz (one cycle per 33.3 ms). Measuring CFF above 30 Hz accurately requires a 120 Hz, 144 Hz, or 240 Hz monitor.',
      },
      {
        q: 'Why does flicker look stronger out of the corner of my eye?',
        a: 'Peripheral retina has a higher proportion of fast-responding magnocellular pathway inputs and rod-mediated temporal sensitivity to large-field luminance changes, so peripheral CFF often exceeds central foveal CFF by several Hertz.',
      },
      {
        q: 'Does monitor PWM dimming interfere with a CFF test?',
        a: 'Yes. Monitors or OLED phones using low-frequency Pulse Width Modulation (PWM, such as 240 Hz or 480 Hz) superimpose hardware backlight flicker onto the software test pattern, which can induce visual fatigue or beat artifacts.',
      },
      {
        q: 'Is Critical Flicker Fusion a medical diagnosis for fatigue or eye disease?',
        a: 'No. While CFF has been studied in psychophysics and neurology research, browser-based CFF readings depend heavily on screen refresh rate, pixel response time, luminance, and pupil size. Use it strictly as an educational psychophysics demonstration.',
      },
      {
        q: 'What is the Ferry-Porter law in flicker vision?',
        a: 'The Ferry-Porter law states that Critical Flicker Fusion frequency increases linearly with the logarithm of stimulus luminance across photopic (daylight) viewing levels, meaning brighter screens make flicker easier to detect.',
      },
    ],
    related: [
      { id: 'monitor_refresh_tester', name: 'Monitor Refresh Rate & Frame Pacing Tester' },
      { id: 'pwm_flicker_eye_health_scanner', name: 'PWM Flicker Eye Health Scanner' },
      { id: 'seizure_flash_check', name: 'Video Flashing & Photosensitivity Analyzer' },
    ],
    articleHtml: `
<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 mb-6">
  <strong>Safety &amp; Informational Notice:</strong> This Critical Flicker Fusion test produces rhythmic flashing patterns. Do not use it if you have photosensitive epilepsy or flicker-triggered migraines. Results are informational psychophysics estimates only—not a medical diagnosis. Consult a qualified clinician for visual or neurological symptoms.
</div>

<h2>How Critical Flicker Fusion (CFF) Works</h2>
<p>Human vision does not capture instantaneous photographic frames; photoreceptors and retinal ganglion cells integrate light over a short temporal window. When a light source alternates between bright and dark phases slowly (such as 10–25 Hz), the visual system tracks each pulse as distinct flicker. As alternation frequency rises, neural persistence bridges the dark intervals until the light appears completely steady—this boundary frequency in <strong>Hertz (Hz)</strong> is your <strong>Critical Flicker Fusion (CFF) threshold</strong>.</p>

<h3>Key Psychophysical Relationships</h3>
<ul>
  <li><strong>Ferry-Porter Law (Luminance):</strong> <code>CFF = a &times; log10(L) + b</code>, where <code>L</code> is retinal illuminance. Raising screen brightness increases the detectable flicker frequency noticeably.</li>
  <li><strong>Granit-Harper Law (Stimulus Area):</strong> Larger flashing targets activate more photoreceptors and raise CFF relative to small pinpoint stimuli.</li>
  <li><strong>Nyquist Display Ceiling:</strong> On any raster monitor refreshing at <code>R</code> Hz, the maximum distortion-free alternating full-contrast cycle frequency is <code>R / 2</code> Hz (requiring at least one bright frame and one dark frame per cycle).</li>
</ul>

<h2>Hardware Refresh Rate Limits vs Testable CFF Range</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Monitor Refresh Rate</th>
        <th class="px-4 py-3">Frame Period</th>
        <th class="px-4 py-3">Max Clean Full-Contrast Cycle</th>
        <th class="px-4 py-3">Suitability for Human CFF</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">60 Hz</td>
        <td class="px-4 py-3">16.67 ms</td>
        <td class="px-4 py-3">30 Hz</td>
        <td class="px-4 py-3">Limited (below typical 40–55 Hz human fusion)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">120 Hz</td>
        <td class="px-4 py-3">8.33 ms</td>
        <td class="px-4 py-3">60 Hz</td>
        <td class="px-4 py-3">Good for standard indoor CFF screening</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">144 Hz</td>
        <td class="px-4 py-3">6.94 ms</td>
        <td class="px-4 py-3">72 Hz</td>
        <td class="px-4 py-3">Strong headroom across adult CFF ranges</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">240 Hz+</td>
        <td class="px-4 py-3">&le; 4.17 ms</td>
        <td class="px-4 py-3">&ge; 120 Hz</td>
        <td class="px-4 py-3">Fine frequency granularity, minimal aliasing</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Browser Timing, and Limitations</h2>
<p>Dedicated laboratory flicker instruments drive high-speed LEDs with microsecond-accurate square or sinusoidal waveforms. A web browser operating through <code>requestAnimationFrame</code> faces four unavoidable hardware constraints:</p>
<ul>
  <li><strong>Frame-Quantized Steps:</strong> If a requested frequency does not divide evenly into your monitor refresh rate, frame cadence alternates unevenly (temporal aliasing), creating a lower-frequency "beat" shimmer that can make fusion seem lower or rougher than true physiological CFF.</li>
  <li><strong>LCD Pixel Transition Lag:</strong> Slow VA or IPS liquid crystal transitions (5–15 ms gray-to-gray) blur bright-to-dark edges, reducing effective modulation depth compared to an instant-response OLED panel.</li>
  <li><strong>Browser VSync &amp; Power Saving:</strong> Battery-saver modes on laptops and mobile Safari often throttle <code>requestAnimationFrame</code> to 30 or 60 Hz even on 120 Hz ProMotion screens, silently capping output frequency.</li>
  <li><strong>Psychophysical Method Bias:</strong> Using only an ascending sweep tends to overestimate CFF slightly due to expectation, while descending-only sweeps underestimate it. Pairing ascending and descending trials (method of limits) reduces response bias.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>Display enthusiasts comparing 60 Hz vs 120/240 Hz motion clarity, lighting engineers demonstrating flicker sensitivity, and cognitive-science students exploring temporal vision will find this utility informative. It should never be used to self-diagnose neurological disorders, optic neuritis, or clinical fatigue.</p>
<ul>
  <li><strong>Mistake 1 — Running on a 60 Hz laptop and assuming CFF is 30 Hz:</strong> You are hitting the 60 Hz Nyquist ceiling, not your eye's true fusion threshold.</li>
  <li><strong>Mistake 2 — Changing brightness between sessions:</strong> Because of the Ferry-Porter law, raising brightness from 20% to 100% can shift your reading by 5–10 Hz.</li>
  <li><strong>Mistake 3 — Ignoring peripheral vs central gaze:</strong> Keep fixation steady on the center marker; glancing away exposes faster peripheral pathways and suddenly reveals flicker.</li>
  <li><strong>Mistake 4 — Testing with background GPU load:</strong> Dropped browser frames cause erratic stutter that mimics real flicker. Close heavy video tabs first.</li>
</ul>

<h3>Authoritative References</h3>
<ul>
  <li><strong>IEEE Std 1789-2015:</strong> Recommended Practices for Modulating Current in High-Brightness LEDs for Mitigating Health Risks to Viewers (temporal light modulation and flicker perception principles).</li>
  <li><strong>CIE TN 006:2016:</strong> Visual Aspects of Time-Modulated Lighting Systems — Definitions and Measurement Models.</li>
</ul>
`,
  },

  focal_length_sim: {
    name: 'Focal Length & Depth of Field Simulator',
    title: 'Focal Length & Depth of Field Calculator',
    description:
      'Visualize camera focal length, sensor crop factor, angle of view, hyperfocal distance, and depth of field (DoF) in real time in your browser.',
    quickAnswer:
      'This interactive optical simulator calculates horizontal and vertical field of view, 35 mm equivalent focal length, hyperfocal distance, and near-to-far depth of field (DoF) for any sensor size, focal length, aperture (f-stop), and subject distance. Adjust sliders to preview perspective framing and background blur before selecting a lens.',
    howTo: [
      {
        name: 'Choose your camera sensor format',
        text: 'Select Full Frame (36 x 24 mm), APS-C (1.5x or 1.6x crop), Micro Four Thirds (2.0x crop), 1-inch, or smartphone sensor to set exact sensor dimensions and circle of confusion.',
      },
      {
        name: 'Set lens focal length in millimeters',
        text: 'Drag the focal length slider (for example, 24 mm wide, 50 mm standard, 85 mm portrait, or 200 mm telephoto) to observe angle-of-view narrowing and background compression.',
      },
      {
        name: 'Dial in aperture f-stop and subject distance',
        text: 'Adjust f-number (such as f/1.4 to f/16) and focus distance in meters or feet to compute near focus limit, far focus limit, total DoF, and hyperfocal distance.',
      },
      {
        name: 'Inspect the depth-of-field distribution',
        text: 'Review how much acceptable sharpness falls in front of versus behind the focus plane, and check whether the background extends to infinity.',
      },
      {
        name: 'Compare equivalence across two sensor sizes',
        text: 'Multiply focal length and f-number by the crop factor to verify equivalent framing and depth of field between APS-C, Micro Four Thirds, and Full Frame bodies.',
      },
    ],
    faq: [
      {
        q: 'How does sensor crop factor affect focal length and depth of field?',
        a: 'A smaller sensor crops the center of the lens image circle, narrowing the field of view by the crop factor (for example, a 50 mm lens on a 1.5x APS-C body frames like a 75 mm lens on Full Frame). To match both framing and depth of field, multiply both focal length and f-number by the crop factor (50 mm f/2 on APS-C matches 75 mm f/3 on Full Frame).',
      },
      {
        q: 'What is hyperfocal distance and why do landscape photographers use it?',
        a: 'Hyperfocal distance is the closest focus distance at which objects at infinity remain acceptably sharp. When you focus at the hyperfocal distance H, everything from half that distance (H/2) to infinity falls within the calculated depth of field.',
      },
      {
        q: 'What is the Circle of Confusion (CoC) in DoF formulas?',
        a: 'Circle of Confusion (c) is the largest blur disk diameter on the camera sensor that still appears as a sharp point to a human viewer in a standard-sized print viewed at normal distance. Common standards use sensor diagonal divided by 1,500 (~0.029–0.030 mm on 35 mm Full Frame, ~0.019–0.020 mm on APS-C).',
      },
      {
        q: 'Does focal length alone cause background compression?',
        a: 'Technically, perspective compression is controlled by camera-to-subject distance, not focal length itself. Telephoto lenses encourage you to step farther back to keep the subject the same size in the frame, which shrinks the relative distance ratio between subject and background.',
      },
      {
        q: 'Why does stopping down to f/22 sometimes look softer than f/8?',
        a: 'Stopping down increases geometric depth of field, but very narrow apertures cause light waves to bend around iris blades (Airy disk diffraction). Once the diffraction spot exceeds the sensor pixel pitch or CoC—often beyond f/11 on APS-C or f/16 on Full Frame—overall image crispness drops.',
      },
      {
        q: 'Is depth of field always split 1/3 in front and 2/3 behind the subject?',
        a: 'No—that is a rough rule of thumb only at moderate distances. At close macro distances, depth of field approaches a 50/50 split around the focal plane; as you approach hyperfocal distance, nearly all of the depth of field extends behind the subject toward infinity.',
      },
    ],
    related: [
      { id: 'exposure_triangle_sim', name: 'Exposure Triangle & EV Simulator' },
      { id: 'sensor_dust_visualizer', name: 'Camera Sensor Dust Visualizer' },
      { id: 'lut_previewer_webgl', name: 'WebGL 3D LUT Color Previewer' },
    ],
    articleHtml: `
<h2>Optical Formulas Behind Focal Length &amp; Depth of Field</h2>
<p>This simulator applies classical thin-lens paraxial optics to compute field of view, hyperfocal distance, and depth-of-field bounds with millimeter precision in your browser:</p>
<ul>
  <li><strong>Field of View (FoV):</strong> <code>FoV = 2 &times; arctan(d / (2 &times; f))</code>, where <code>d</code> is sensor width, height, or diagonal in mm and <code>f</code> is true lens focal length in mm.</li>
  <li><strong>Hyperfocal Distance (H):</strong> <code>H = f + (f&sup2; / (N &times; c))</code>, where <code>N</code> is the aperture f-number and <code>c</code> is the sensor Circle of Confusion (typically <code>diagonal / 1500</code>).</li>
  <li><strong>Near Focus Limit (Dn):</strong> <code>Dn = (s &times; (H - f)) / (H + s - 2f)</code>, where <code>s</code> is subject focus distance in mm.</li>
  <li><strong>Far Focus Limit (Df):</strong> <code>Df = (s &times; (H - f)) / (H - s)</code> when <code>s &lt; H</code>, and infinity (&infin;) whenever <code>s &ge; H</code>.</li>
  <li><strong>Total Depth of Field:</strong> <code>DoF = Df - Dn</code>.</li>
</ul>

<h2>Common Sensor Formats, Crop Factors, and CoC Standards</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Sensor Format</th>
        <th class="px-4 py-3">Dimensions (mm)</th>
        <th class="px-4 py-3">35 mm Crop Factor</th>
        <th class="px-4 py-3">Standard CoC (mm)</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Medium Format (44x33)</td>
        <td class="px-4 py-3">43.8 &times; 32.9</td>
        <td class="px-4 py-3">0.79&times;</td>
        <td class="px-4 py-3">0.036 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Full Frame (35 mm)</td>
        <td class="px-4 py-3">36.0 &times; 24.0</td>
        <td class="px-4 py-3">1.00&times;</td>
        <td class="px-4 py-3">0.029 – 0.030 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">APS-C (Sony / Nikon / Fuji)</td>
        <td class="px-4 py-3">23.5 &times; 15.6</td>
        <td class="px-4 py-3">1.53&times;</td>
        <td class="px-4 py-3">0.019 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">APS-C (Canon)</td>
        <td class="px-4 py-3">22.3 &times; 14.9</td>
        <td class="px-4 py-3">1.61&times;</td>
        <td class="px-4 py-3">0.018 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Micro Four Thirds</td>
        <td class="px-4 py-3">17.3 &times; 13.0</td>
        <td class="px-4 py-3">2.00&times;</td>
        <td class="px-4 py-3">0.015 mm</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">1-Inch Type</td>
        <td class="px-4 py-3">13.2 &times; 8.8</td>
        <td class="px-4 py-3">2.73&times;</td>
        <td class="px-4 py-3">0.011 mm</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Real-Lens Deviations, and Limitations</h2>
<p>While thin-lens equations accurately predict framing and focus envelopes for most general photography, real multi-element lenses deviate slightly in four predictable scenarios:</p>
<ul>
  <li><strong>Focus Breathing:</strong> Internal-focusing zoom and prime lenses often shorten their effective focal length at close focus distances. A 70–200 mm lens set to 200 mm at 1.5 m may actually behave closer to 150–170 mm, widening real-world FoV and DoF slightly compared to nominal markings.</li>
  <li><strong>Pupil Magnification (Macro Range):</strong> At magnifications above 1:4, asymmetric optical designs have a pupil magnification ratio <code>P != 1</code>, which shifts effective f-stop (<code>N_eff = N &times; (1 + m/P)</code>) and narrows real DoF.</li>
  <li><strong>High-Resolution Pixel Peeping:</strong> Classical CoC assumes viewing an 8 &times; 10 inch print from roughly 25 cm. If you inspect a 45 MP or 61 MP raw file at 100% magnification on a monitor, perceptible blur begins at a smaller CoC (~2 pixel pitches), making practical critical sharpness shallower than textbook DoF.</li>
  <li><strong>Diffraction Softening:</strong> Above the diffraction-limited aperture (roughly f/11 on high-density APS-C and f/16 on Full Frame), Airy disk spread degrades fine detail even inside the geometric DoF zone.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>Photographers comparing prime lenses (such as 35 mm vs 50 mm vs 85 mm), cinematographers planning pull-focus tolerances, and landscape shooters calculating hyperfocal distances can use this visual simulator to test setups before buying glass or going on location.</p>
<ul>
  <li><strong>Mistake 1 — Typing 35 mm equivalent focal length instead of true focal length:</strong> Always enter the lens's physical focal length printed on the barrel (e.g., 35 mm on APS-C) and select the matching sensor format; entering 52 mm with an APS-C sensor double-counts the crop factor.</li>
  <li><strong>Mistake 2 — Assuming f/1.4 is always better for portraits:</strong> At 1.5 meters with an 85 mm f/1.4 on Full Frame, total DoF is roughly 2.5 cm—meaning one eye can be sharp while the nose tip and far eye fall out of focus.</li>
  <li><strong>Mistake 3 — Focusing on the foreground when aiming for infinity:</strong> Focusing closer than the hyperfocal distance leaves distant mountains visibly soft; focus at or slightly beyond H for landscape crispness.</li>
  <li><strong>Mistake 4 — Ignoring diffraction at f/22:</strong> If a scene requires massive front-to-back sharpness, focus stacking two or three frames at f/8 typically outperforms a single diffraction-softened shot at f/22.</li>
</ul>

<h3>Authoritative Optical References</h3>
<ul>
  <li><strong>ISO 517:</strong> Photography — Apertures and related properties pertaining to photographic lenses — Designations and measurements.</li>
  <li><strong>ZEISS Camera Lens News / Optical Depth-of-Field Monograph:</strong> Paraxial Circle of Confusion and pupil-magnification methodology.</li>
</ul>
`,
  },
};

const toolsDir = path.resolve('src/content/tools');
for (const [slug, upd] of Object.entries(UPDATES_PART1)) {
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
  console.log(`${slug}: title=${data.title.length}c desc=${data.description.length}c qa=${qaWc}w howTo=${data.howTo.length} faq=${data.faq.length} total=${wc}w`);
}
