import fs from 'node:fs';
import path from 'node:path';

const CATEGORY_HUB_MAP = {
  'Display / Screen': '/category/display-screen',
  'Gaming / Input': '/category/gaming-input',
  'Audio / Sound': '/category/audio-sound',
  'Hardware / Diagnostics': '/category/hardware-diagnostics',
  'Crypto / Security': '/category/crypto-security',
};

const TOPUPS = {
  dead_pixel_check: `
<h2>Documenting Pixel Defects Clearly for Retail Returns or RMA</h2>
<p>If you spot a dead pixel or bright stuck subpixel on a new monitor or laptop, capture clean proof before packing the box. Display the slide with the highest contrast against the defect (Pure White for a dark dot, Pure Black for a bright stuck subpixel), hold a ruler edge or sticky-note pointer 2 cm away from the dot so your smartphone camera locks sharp focus onto the pixel grid, and photograph both a close-up macro view and a full-screen shot showing the monitor bezel and serial label. Clear focus onto the individual subpixel grid resolves warranty inquiries smoothly on the first email.</p>
`,
  dead_pixel_strobe: `
<h2>Troubleshooting Persistent Bright Dots Before Filing an RMA</h2>
<p>Before concluding that a bright colored dot on an LCD monitor requires a panel swap, run two quick isolation checks outside the browser. First, switch the display to a second video input (for example, plug a laptop into HDMI 2 instead of DisplayPort 1) or open the monitor's own hardware OSD menu directly over the dot: if the dot disappears inside the OSD menu, the cause is a dead GPU memory artifact or OS software overlay rather than the display panel itself. Second, power-cycle the monitor completely by unplugging AC power for 60 seconds so residual charge on the timing controller (T-CON) board drains fully before re-checking on a static black slide.</p>
`,
  keyboard_latency_test: `
<h2>Testing Key Stabilization, Modifiers &amp; USB Hub Overhead</h2>
<p>Different keys on the exact same keyboard can feel subtly different in tap cadence: stabilized long keys (Spacebar, Enter, Left Shift) carry heavier keycap mass and wire friction than 1u alpha keys, slightly lengthening physical hold times during fast double-taps. When comparing two keyboards fairly, always tap the same single 1u key (such as <code>J</code> or <code>F</code>) plugged directly into a motherboard rear USB port rather than an unpowered monitor hub, and record at least 25 light flicks per board.</p>
`,
  lufs_loudness_meter: `
<h2>Quick Pre-Export Loudness Checklist for Creators &amp; Podcasters</h2>
<p>Before rendering your final video or podcast episode, follow a clean three-step loudness pass in your editor or DAW: apply gentle high-pass filtering (~70–85 Hz on voice) so sub-audible mic rumble does not waste headroom, use a transparent true-peak limiter with ceiling set to <code>−1.0 dBTP</code> (or <code>−1.5 dBTP</code> for MP3 podcasts), and verify integrated loudness across the entire exported file here—targeting <code>−14 LUFS</code> for YouTube/Spotify or <code>−16 LUFS</code> stereo / <code>−19 LUFS</code> mono for spoken-word podcasts.</p>
`,
  webgpu_vram_thermal_check: `
<h2>Comparing Browser WebGPU Stability Against Real AI &amp; 3D Workloads</h2>
<p>Modern browser applications increasingly rely on WebGPU for local LLM inference (WebLLM / ONNX Runtime Web), real-time 4K video shaders, and CAD viewport rendering—workloads that combine heavy floating-point math with large weight-buffer reads from VRAM. Checking your adapter's <code>maxBufferSize</code> ceiling and watching 5- to 10-minute compute stability here predicts directly whether a laptop can sustain local browser AI generation or 3D viewport previews without thermal stutter or OS driver resets.</p>
<p>For clean before-and-after hardware verification (such as testing a laptop cooling pad, comparing Silent vs. Performance fan curves, or confirming fresh GPU thermal paste), keep room temperature steady, plug in the full-wattage AC power brick, close competing browser tabs, and log both cold-start throughput (second 30) and thermal-soak throughput (minute 8).</p>
`,
  battery_discharge_monitor: `
<h2>How Display Technology, Refresh Rate &amp; Wi-Fi Signal Shape Drain</h2>
<p>Three hardware subsystems dominate laptop and phone discharge curves far more than casual web browsing CPU usage: screen backlight or OLED pixel luminance, panel refresh rate, and weak wireless radios. On IPS/Mini-LED laptops, stepping brightness from 100% down to 50% often cuts display power draw by 40% to 60%; on OLED laptops and phones, dark-mode interfaces cut pixel emitter power dramatically on text-heavy sites. Likewise, operating at the edge of weak Wi-Fi or 5G coverage forces wireless transceivers to boost transmit power continuously—comparing two 15-minute discharge logs (one at 144 Hz bright mode vs. one at 60 Hz 50% brightness) shows you the exact hour-by-hour runtime gain on your specific machine.</p>
`,
  offline_qr_airgap: `
<h2>Verifying Integrity &amp; Air-Gap Hygiene After Transfer</h2>
<p>Reliable offline workflows treat verification as mandatory rather than optional. After the receiving device collects every frame and reconstructs the payload, compare a short cryptographic checksum (such as the first and last 8 hexadecimal characters of a SHA-256 digest) visually between sender and receiver before executing scripts, importing cryptographic keys, or broadcasting signed transactions. Once verified, clear the browser tab on both machines, keep the offline device's Wi-Fi and Bluetooth radios disabled, and store any backup ciphertext separately from its decryption passphrase.</p>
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

const EXTRA_FAQS = {
  webgpu_vram_thermal_check: {
    q: 'Why does Chrome or Edge sometimes limit WebGPU to integrated graphics on Windows laptops?',
    a: 'Windows Graphics Settings can override a browser high-performance adapter request to preserve battery life. Setting Chrome or Edge explicitly to High Performance in Windows Display Graphics settings and plugging in the full-wattage AC charger routes WebGPU compute shaders directly to your discrete GPU.',
  },
  battery_discharge_monitor: {
    q: 'Why does my charging rate slow down sharply after reaching 80% battery?',
    a: 'Lithium-ion chargers follow a Constant-Current / Constant-Voltage (CC/CV) charging curve: fast constant-current charging carries cells rapidly to ~80%, after which the controller holds voltage constant and tapers current down gradually to protect cell chemistry and reduce heat between 80% and 100%.',
  },
  offline_qr_airgap: {
    q: 'Can animated QR air-gap transfers work without an internet connection once the page is open?',
    a: 'Yes. Once the static page assets load in your browser, all chunk splitting, Reed-Solomon QR rendering, and camera scanning execute locally in JavaScript and HTML5 Canvas without making any network requests—you can switch both devices into Airplane Mode before entering your payload.',
  },
};

for (const [slug, extraHtml] of Object.entries(TOPUPS)) {
  const filePath = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const marker = extraHtml.trim().slice(0, 45);
  if (!data.articleHtml.includes(marker)) {
    data.articleHtml = `${data.articleHtml.trim()}\n\n${extraHtml.trim()}\n`;
  }
  if (EXTRA_FAQS[slug] && !data.faq.some((f) => f.q === EXTRA_FAQS[slug].q)) {
    data.faq.push(EXTRA_FAQS[slug]);
  }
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

console.log('\n=== BATCH 4 QUALITY VALIDATION (FINAL) ===');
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
