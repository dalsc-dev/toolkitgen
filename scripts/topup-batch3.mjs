import fs from 'node:fs';
import path from 'node:path';

const CATEGORY_HUB_MAP = {
  'Vision / Optometry': '/category/vision-optometry',
  'Audio / Sound': '/category/audio-sound',
  'Display / Screen': '/category/display-screen',
};

const TOPUPS = {
  amsler_grid_macular: `
<h2>How Retinal Specialists Follow Up Abnormal Amsler Observations</h2>
<p>When a patient reports new central waviness or a faint gray patch on an Amsler grid, an ophthalmologist or optometrist typically performs a quick, non-invasive <strong>Optical Coherence Tomography (OCT)</strong> cross-sectional scan of the macula. Unlike a surface photograph, OCT maps individual retinal cell layers down to micron resolution, distinguishing dry drusen deposits from subretinal fluid leakage, epiretinal membrane traction, or central serous fluid pockets in under a minute.</p>
<p>For patients instructed by their eye doctor to monitor a known macular condition at home, consistency matters far more than testing daily in varying conditions: use the same reading eyewear, sit at the same measured distance (~35 cm) in consistent room lighting, test each eye separately once a week (or on the schedule your clinician recommended), and mark any changed grid region on paper with the date so your doctor can compare changes objectively across visits.</p>
`,
  color_blindness_sim: `
<h2>Testing Automated Tokens, Dark Mode &amp; Accessible Data Visualization</h2>
<p>Modern design systems increasingly store semantic tokens (<code>--color-success</code>, <code>--color-warning</code>, <code>--color-danger</code>) across both light and dark themes. Running screenshots of <em>both</em> themes through deuteranopia, protanopia, and tritanopia previews often uncovers hidden dark-mode failures that light mode hides—most notably saturated crimson error text (<code>#DC2626</code>) placed over dark slate surfaces (<code>#0F172A</code>), which loses severe perceived luminance for protanopic readers even when normal-vision contrast calculators look borderline acceptable.</p>
<p>For multi-series dashboards, choropleth maps, and scatter plots, combine three defensive layers: choose a colorblind-safe base ramp (such as <strong>Okabe-Ito</strong> for categorical series or <strong>Cividis</strong> / <strong>Viridis</strong> for continuous heatmaps), vary luminance monotonically from light to dark so the chart remains legible in grayscale, and pair distinct marker geometries (circles, triangles, squares) or direct inline curve labels so no reader ever has to decode a detached color legend by hue alone.</p>
`,
  contrast_sensitivity_function: `
<h2>Comparing Gabor CSF Thresholds Against Clinical Vision Standards</h2>
<p>In clinical optometry and vision science, contrast sensitivity complements visual acuity across several specialized assessments. Aviation, commercial driving, and post-refractive-surgery follow-ups (such as LASIK, PRK, or multifocal intraocular lens implants) frequently track mid-to-high spatial frequency CSF (6, 12, and 18 cpd) alongside glare-source testing because mild optical aberrations, tear-film scatter, or lens halos depress contrast thresholds long before high-contrast 20/20 Snellen letters drop a line.</p>
<p>When repeating a browser CSF session over time—for instance, comparing worn eyeglasses against freshly cleaned anti-reflective lenses—standardize three environmental variables: maintain identical screen luminance (around 100–140 cd/m² in a dim room), keep viewing distance measured with a tape measure so cycles per degree stay locked, and pause briefly between runs to avoid temporary retinal afterimages (contrast adaptation) that artificially elevate subsequent thresholds.</p>
`,
  duochrome_vision_balance: `
<h2>How Optometrists Control Accommodation During Clinical Duochrome Checks</h2>
<p>During an in-office refraction, preventing involuntary focusing (<strong>accommodation</strong>) is the key to an accurate duochrome endpoint. Clinicians intentionally "fog" the eye with slight excess plus power (+0.50 D) before presenting the red-green split chart so the red side clearly begins sharper, then step minus power in 0.25 D increments only until red and green look equally crisp. Stopping at the first point of equality prevents younger patients with strong ciliary muscles from absorbing extra minus power—a common source of afternoon headaches and computer eye fatigue.</p>
<p>In patients with significant uncorrected astigmatism (cylindrical error), vertical and horizontal strokes of the black rings focus at different depths along the visual axis, making both red and green halves appear subtly shadowed regardless of spherical balance. If neither panel ever looks cleanly crisp at distance—even when alternating eyes—pair this observation with an <strong>Astigmatism Fan Chart</strong> check and mention both findings at your next optometric appointment.</p>
`,
  hearing_audiogram_test: `
<h2>Understanding Clinical Hearing Threshold Grades &amp; Speech Bananas</h2>
<p>In a certified sound-booth audiogram measured in calibrated <strong>dB HL</strong> (ANSI S3.6 / ISO 389), audiologists classify pure-tone averages across the core speech frequencies (500, 1000, 2000, and 4000 Hz) into broad clinical bands: normal hearing (typically <code>0–20 dB HL</code>), mild loss (<code>21–40 dB HL</code>), moderate loss (<code>41–55 dB HL</code>), moderately severe (<code>56–70 dB HL</code>), and severe-to-profound above <code>71 dB HL</code>. Most everyday conversational speech phonemes fall inside an area audiologists call the <strong>speech banana</strong>—spanning roughly 250 Hz to 6000 Hz at conversational intensities around 20 to 50 dB HL.</p>
<p>Because uncalibrated consumer headphones cannot anchor 0 dB HL physically, the most meaningful takeaway from a browser sweep is the <em>shape</em> and <em>symmetry</em> of your curve: whether thresholds stay flat across 250–8000 Hz or drop sharply at 4000 Hz and 8000 Hz, and whether left and right ears match closely even after reversing the headphones.</p>
`,
  tinnitus_frequency_matcher: `
<h2>Logging Pitch, Loudness &amp; Triggers for Your Audiology Visit</h2>
<p>Bringing structured self-observation notes to an audiology or ENT appointment makes clinical evaluation significantly faster and more productive. Alongside your matched frequency in Hertz (and confirmation that you checked <code>0.5×</code> and <code>2×</code> octaves), jot down four concise context details over a normal week: whether the pitch stays steady or fluctuates after caffeine, poor sleep, jaw clenching (TMJ tension), or loud noise exposure; whether it affects one ear or both ears symmetrically; whether it sounds tonal, hissing, or heartbeat-synced; and whether you also notice muffled speech in noisy restaurants.</p>
<p>Clinicians combine that symptom history with a calibrated pure-tone audiogram (often extending to high frequencies from 9 to 16 kHz) and tympanometry. Treating simple contributing factors—such as impacted earwax, unaddressed mild high-frequency hearing loss, jaw tension, or sleep disruption—often reduces day-to-day tinnitus intrusiveness substantially under professional guidance.</p>
`,
  hearing_age_test: `
<h2>Why Protecting Hearing Below 8 kHz Matters Far More Than Chasing 18 kHz</h2>
<p>Online "hearing age" videos often alarm healthy adults in their 30s or 40s when a 16 kHz tone vanishes, even though losing ultra-high frequencies above 15 kHz is an expected biological progression that rarely interferes with speech or music enjoyment. What deserves genuine proactive protection is the <strong>2,000 to 8,000 Hz</strong> speech-consonant range—particularly the vulnerable 4,000 Hz zone where unprotected exposure to concerts (100–110 dBA), power tools, motorcycles, or loud in-ear monitors causes cumulative outer hair-cell damage.</p>
<p>Occupational health bodies including <strong>NIOSH</strong> and the <strong>WHO</strong> highlight the 3 dB equal-energy exchange rule: every 3 dB increase doubles acoustic sound energy and halves safe daily listening duration (for example, 85 dBA for 8 hours drops to 88 dBA for 4 hours and 100 dBA for just 15 minutes). Using well-sealed noise-isolating headphones so you do not crank volume over commute noise protects both your present clarity and long-term cochlear reserve.</p>
`,
  audio_latency_loopback: `
<h2>Practical Ways to Lower Audio Latency on Windows, macOS &amp; Mobile</h2>
<p>If your acoustic loopback measurement reveals sluggish delay during rhythm gaming, video editing, or browser synth playback, tackle the highest-impact bottlenecks in order:</p>
<ul>
  <li><strong>Switch From Bluetooth to Wired or 2.4 GHz Dongle:</strong> Replacing standard Bluetooth SBC/AAC earbuds (~180 ms) with a 3.5 mm wired headset or dedicated low-latency 2.4 GHz USB wireless dongle (~25 ms) typically cuts more than 140 ms in a single step.</li>
  <li><strong>Disable Hidden OS Audio DSP &amp; Spatial Effects:</strong> Windows Spatial Sound, Dolby Atmos post-processing, and vendor motherboard equalizer suites add extra buffering blocks (often 15–40 ms) before audio leaves the DAC.</li>
  <li><strong>Use Dedicated USB Interfaces With Small Buffers for Music:</strong> For browser Web Audio synths or native DAW tracking, connect a class-compliant USB audio interface running at 48 kHz with a 64- or 128-sample buffer (1.33–2.67 ms per block) and close background browser tabs that cause audio thread jitter.</li>
</ul>
`,
  monitor_gamma_calibrator: `
<h2>Step-by-Step OSD Tuning Order for Most Desktop Monitors</h2>
<p>Adjusting display controls in the wrong sequence wastes time because contrast and picture presets interact with gamma tracking. Follow this repeatable four-step hardware order inside your monitor's On-Screen Display (OSD) menu before touching GPU driver sliders:</p>
<ol>
  <li><strong>Select a Neutral Picture Preset First:</strong> Switch away from Vivid, FPS, or Dynamic modes into <em>Standard</em>, <em>Custom</em>, or <em>sRGB</em> mode, and disable dynamic contrast, eco-dimming, and black-stabilizer boosts.</li>
  <li><strong>Set White Point to Warm / 6500K (D65):</strong> Avoid bluish "Cool" presets (8000K–9300K) that skew visual skin tones and strain eyes in dim rooms.</li>
  <li><strong>Dial Backlight Brightness to Room Lighting:</strong> Match white screen brightness comfortably to a sheet of white paper on your desk—usually 25%–45% backlight indoors—rather than blinding 100% factory defaults.</li>
  <li><strong>Verify Gamma 2.2 &amp; Clipping Steps:</strong> Cycle the OSD Gamma modes (Mode 1/2/3 or 1.8/2.0/2.2/2.4) until the 2.2 stripe patch blends seamlessly and both shadow steps (RGB 6–12) and highlight steps (RGB 244–253) remain cleanly separated.</li>
</ol>
`,
  display_color_gamut_visualizer: `
<h2>Practical CSS Color 4 &amp; Image Export Checklist for Designers</h2>
<p>Knowing your monitor supports Display-P3 helps most when you translate it into clean cross-device production workflows. When styling web apps, define standard sRGB hex or <code>rgb()</code> colors first so older monitors and screenshots stay predictable, then layer progressive wide-gamut accents inside <code>@media (color-gamut: p3)</code> using <code>oklch()</code> or <code>color(display-p3 ...)</code>. Because <strong>OKLCH</strong> separates lightness (L), chroma (C), and hue (H) perceptually, nudging chroma upward for P3 screens keeps button contrast ratios consistent without accidentally breaking WCAG text legibility.</p>
<p>For photography and marketing graphics exported from Lightroom, Photoshop, or Figma, always embed the explicit ICC color profile (<strong>Display P3</strong> or <strong>sRGB IEC61966-2.1</strong>) inside JPEG, PNG, WebP, and AVIF files. Stripping ICC metadata during aggressive image compression causes browsers to reinterpret Display-P3 pixel numbers as sRGB—instantly dulling reds and oranges into flat, desaturated tones on every screen.</p>
`,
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
const BATCH3_SLUGS = Object.keys(TOPUPS);

for (const [slug, extraHtml] of Object.entries(TOPUPS)) {
  const filePath = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const marker = extraHtml.trim().slice(0, 45);
  if (!data.articleHtml.includes(marker)) {
    data.articleHtml = `${data.articleHtml.trim()}\n\n${extraHtml.trim()}\n`;
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

const report = [];
let hasFailure = false;

console.log('\n=== BATCH 3 QUALITY VALIDATION (FINAL) ===');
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
