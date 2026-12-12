import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TOOLS_DIR = path.join(ROOT, 'src/content/tools');
const GUIDES_DIR = path.join(ROOT, 'src/content/guides');
const QA_DIR = path.join(ROOT, 'qa');
fs.mkdirSync(QA_DIR, { recursive: true });

const globalCss = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');
const baseLayout = fs.readFileSync(path.join(ROOT, 'src/layouts/BaseLayout.astro'), 'utf8');
const toolLayout = fs.readFileSync(path.join(ROOT, 'src/layouts/ToolLayout.astro'), 'utf8');
const slugPage = fs.readFileSync(path.join(ROOT, 'src/pages/tool/[slug].astro'), 'utf8');
const layoutHtml = `${baseLayout}\n${toolLayout}\n${slugPage}`;
const layoutIds = new Set([...layoutHtml.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]));

const CANONICAL_13 = [
  'Audio / Sound',
  'Display / Screen',
  'Hardware / Diagnostics',
  'Vision / Optometry',
  'Wellness / Biofeedback',
  'Gaming / Input',
  'Developer / Data',
  'Crypto / Security',
  'Productivity / Utility',
  'Camera / Sensor',
  'Brain / Cognition',
  'System / Network',
  'Everyday / Fun',
];
const CANONICAL_SET = new Set(CANONICAL_13.map((c) => c.toLowerCase()));
const LEGACY_CATEGORY_ALIASES = {
  'games & interactive': 'Gaming / Input',
  'input / peripherals': 'Gaming / Input',
  'display / graphics': 'Display / Screen',
  'developer / security': 'Crypto / Security',
  'hardware / storage': 'Hardware / Diagnostics',
};

// Tier A: Top 20 high-RPM Vision / Display / Hardware / Core tools (Batch 1 priority)
const TIER_A_SLUGS = [
  'visual_acuity_snellen',
  'pupillary_distance_cam',
  'astigmatism_fan_chart',
  'amsler_grid_macular',
  'flicker_fusion_threshold',
  'oled_burnin_protector',
  'oled_burn_in_fixer',
  'dead_pixel_check',
  'dead_pixel_strobe',
  'monitor_backlight_bleed',
  'monitor_refresh_tester',
  'monitor_gamma_calibrator',
  'ble_rssi_meter',
  'haptic_rhythm_designer',
  'gamepad_snapback_diagnostic',
  'cpr_metronome_bpm',
  'pwm_flicker_eye_health_scanner',
  'color_blindness_sim',
  'eye_dominance_test',
  'near_vision_jaeger_chart',
];
const TIER_A_SET = new Set(TIER_A_SLUGS);

const ISLAND_SLUGS = new Set(['amsler_grid_macular', 'docker_compose_linter', 'airdrop_web_universal']);

const API_PATTERNS = {
  camera: /getUserMedia|mediaDevices|ImageCapture|videoWidth/i,
  microphone: /audio\s*:\s*true|getUserMedia\s*\(\s*\{[^}]*audio|SpeechRecognition|webkitSpeechRecognition/i,
  audiocontext: /AudioContext|webkitAudioContext|createOscillator|createAnalyser/i,
  bluetooth: /navigator\.bluetooth/i,
  nfc: /NDEFReader/i,
  webgpu: /navigator\.gpu/i,
  webgl: /getContext\s*\(\s*["']webgl/i,
  gamepad: /getGamepads|gamepadconnected/i,
  vibration: /navigator\.vibrate/i,
  devicemotion: /DeviceMotionEvent|DeviceOrientationEvent|devicemotion|deviceorientation/i,
  battery: /getBattery/i,
  clipboard: /navigator\.clipboard/i,
  geolocation: /navigator\.geolocation/i,
  filesystem: /showOpenFilePicker|FileReader|DataTransfer/i,
  speechsynthesis: /speechSynthesis/i,
  webserial: /navigator\.serial/i,
  webhid: /navigator\.hid/i,
  webauthn: /navigator\.credentials/i,
};

const NETWORK_PATTERN = /fetch\s*\(|XMLHttpRequest|WebSocket|RTCPeerConnection|navigator\.connection/i;

const toolFiles = fs.readdirSync(TOOLS_DIR).filter((f) => f.endsWith('.json')).sort();
const guideFiles = fs.readdirSync(GUIDES_DIR).filter((f) => f.endsWith('.json')).sort();
const guides = guideFiles.map((f) => JSON.parse(fs.readFileSync(path.join(GUIDES_DIR, f), 'utf8')));

const tools = toolFiles.map((f) => ({
  file: f,
  filePath: `src/content/tools/${f}`,
  data: JSON.parse(fs.readFileSync(path.join(TOOLS_DIR, f), 'utf8')),
}));

const incomingRelated = Object.fromEntries(tools.map((t) => [t.data.id, 0]));
for (const t of tools) {
  for (const r of t.data.related || []) {
    if (r && r.id in incomingRelated) incomingRelated[r.id]++;
  }
}

const guideCountMap = Object.fromEntries(tools.map((t) => [t.data.id, 0]));
for (const g of guides) {
  for (const tid of g.relatedTools || []) {
    if (tid in guideCountMap) guideCountMap[tid]++;
  }
}

const manifest = [];
const orphanRows = [];
const policyRows = [];

function csvEscape(v) {
  const s = String(v ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

for (const item of tools) {
  const d = item.data;
  const slug = d.id;
  const toolHtml = d.toolHtml || '';
  const toolScript = d.toolScript || '';
  const articleHtml = d.articleHtml || '';
  const quickAnswer = d.quickAnswer || '';
  const faq = d.faq || [];
  const howTo = d.howTo || [];
  const externalScripts = d.externalScripts || [];

  const plain = [
    quickAnswer,
    articleHtml,
    ...howTo.map((s) => `${s.name || ''} ${s.text || ''}`),
    ...faq.map((f) => `${f.q || ''} ${f.a || ''}`),
  ]
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const wordCount = plain ? plain.split(' ').length : 0;

  const requiredApis = [];
  for (const [api, re] of Object.entries(API_PATTERNS)) {
    if (re.test(toolScript)) requiredApis.push(api);
  }
  const needsNetwork = NETWORK_PATTERN.test(toolScript) || externalScripts.length > 0;

  // Missing DOM IDs
  const htmlIds = new Set([
    ...layoutIds,
    ...[...toolHtml.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]),
    ...[...toolScript.matchAll(/\bid=["']([^"'$]+)["']/g)].map((m) => m[1]),
    ...[...toolScript.matchAll(/\.id\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]),
  ]);
  const referencedIds = [...new Set([...toolScript.matchAll(/getElementById\s*\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]))];
  const missingIds = referencedIds.filter((id) => !htmlIds.has(id));
  const unguardedMissingIds = missingIds.filter((id) => {
    const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const stripped = toolScript.replace(
      new RegExp(`if\\s*\\(\\s*document\\.getElementById\\(\\s*["']${esc}["']\\s*\\)\\s*\\)\\s*document\\.getElementById\\(\\s*["']${esc}["']\\s*\\)\\s*\\.`, 'g'),
      ''
    );
    return new RegExp(`getElementById\\(\\s*["']${esc}["']\\s*\\)\\s*\\.`, 'g').test(stripped);
  });

  // Missing inline handler functions
  const inlineHandlers = [
    ...new Set(
      [...toolHtml.matchAll(/\bon(?:click|input|change|submit|keydown|keyup|mousedown|mouseup|touchstart)=["']([^"']+)["']/gi)].map(
        (m) => m[1]
      )
    ),
  ];
  const missingHandlerFns = [];
  if (!ISLAND_SLUGS.has(slug)) {
    for (const h of inlineHandlers) {
      const m = h.match(/^\s*([a-zA-Z_$][\w$]*)\s*\(/);
      if (m) {
        const fn = m[1];
        if (!['this', 'window', 'document', 'console', 'navigator', 'alert', 'confirm', 'if', 'setTimeout'].includes(fn)) {
          const defRe = new RegExp(`(function\\s+${fn}\\b|window\\.${fn}\\s*=|(?:const|let|var)\\s+${fn}\\s*=)`);
          if (!defRe.test(toolScript)) missingHandlerFns.push(fn);
        }
      }
    }
  }

  // Suspect unstyled legacy CSS classes
  const allClasses = new Set();
  for (const m of toolHtml.matchAll(/\bclass=["']([^"']+)["']/g)) {
    for (const c of m[1].split(/\s+/)) if (c) allClasses.add(c);
  }
  const suspectCustomCss = [...allClasses].filter(
    (c) =>
      /^(credit-card-box|snellen-container|optotype|duochrome|glass-card|tool-container|slider-thumb|custom-range|neon-|cyber-|matrix-|retro-|gauge-|meter-|radar-|oscilloscope-|canvas-wrap|chart-wrap|modal-overlay|game-board|card-front|card-back)/.test(
        c
      ) &&
      !globalCss.includes(`.${c}`) &&
      !toolHtml.includes(`.${c}`)
  );

  const hasAlertPrompt = /\b(window\.)?(alert|prompt)\s*\(/.test(toolScript);
  const rawCatLower = (d.category || '').trim().toLowerCase();
  const mappedCategory = LEGACY_CATEGORY_ALIASES[rawCatLower] || d.category;
  const inCanonical13 = CANONICAL_SET.has(rawCatLower) || Boolean(LEGACY_CATEGORY_ALIASES[rawCatLower]);
  const tier = TIER_A_SET.has(slug) ? 'A' : d.version >= 2 ? 'B' : 'C';

  // Policy flags
  const uiAndScript = [d.name, d.title, d.description, toolHtml, toolScript].join('\n');
  const article = [quickAnswer, articleHtml].join('\n');
  const policyFlags = [];

  if (/(prescription glasses|diopter|recommended for driving|strictly required for driving|medically accurate|analyzePrescription)/i.test(uiAndScript)) {
    policyFlags.push({
      severity: 'HIGH',
      type: 'YMYL_MEDICAL_PRESCRIPTION_CLAIM',
      evidence: 'UI/Script claims medically accurate optotypes or prescribes diopter lens powers / driving requirements',
      action: 'Replace prescription/diopter outputs with non-diagnostic acuity summary + clear eye-care professional disclaimer',
    });
  }
  if (/\b(hacker|exploit|bypass waf|crack password|penetration test)\b/i.test(`${d.name} ${d.title} ${d.description} ${toolHtml}`)) {
    policyFlags.push({
      severity: 'MEDIUM',
      type: 'SECURITY_SENSITIVE_WORDING',
      evidence: 'Security/hacking wording found in tool title/UI',
      action: 'Use neutral educational/defensive engineering terminology',
    });
  }
  if (/\b(click (the |our )?ads?|support us by clicking)\b/i.test(uiAndScript + article)) {
    policyFlags.push({
      severity: 'HIGH',
      type: 'AD_CLICK_SOLICITATION',
      evidence: 'Copy encourages ad clicks',
      action: 'Remove ad-click encouragement immediately',
    });
  }
  if (d.category === 'Vision / Optometry' || d.category === 'Wellness / Biofeedback') {
    if (!/not a (medical|clinical)|informational|not intended to diagnose|consult a/i.test(article + ' ' + uiAndScript)) {
      policyFlags.push({
        severity: 'MEDIUM',
        type: 'YMYL_MISSING_DISCLAIMER',
        evidence: `${d.category} tool lacks explicit non-diagnostic screening disclaimer`,
        action: 'Add visible non-diagnostic informational screening notice',
      });
    }
  }

  for (const pf of policyFlags) {
    policyRows.push([slug, d.category, pf.severity, pf.type, pf.evidence, pf.action]);
  }

  // Orphans / discoverability row
  const orphanIssues = [];
  if (!inCanonical13) orphanIssues.push('NON_CANONICAL_CATEGORY_MISSING_FROM_HEADER');
  if (incomingRelated[slug] === 0) orphanIssues.push('NO_MANUAL_INCOMING_RELATED_LINKS');
  if (orphanIssues.length > 0) {
    orphanRows.push([
      slug,
      d.category,
      inCanonical13 ? d.category : 'Productivity / Utility (fallback)',
      inCanonical13 ? 'yes' : 'no',
      incomingRelated[slug],
      guideCountMap[slug],
      orphanIssues.join('; '),
    ]);
  }

  manifest.push({
    slug,
    name: d.name,
    title: d.title,
    category: d.category,
    inCanonical13,
    tier,
    version: d.version || 1,
    filePath: item.filePath,
    isIsland: ISLAND_SLUGS.has(slug),
    wordCount,
    noindex: Boolean(d.noindex),
    requiredApis,
    needsNetwork,
    externalScripts,
    staticAudit: {
      missingIds,
      unguardedMissingIds,
      missingHandlerFns,
      suspectCustomCss,
      hasAlertPrompt,
      policyFlagCount: policyFlags.length,
    },
  });
}

// Sort manifest: Tier A (in priority order) first, then B, then C alphabetically
manifest.sort((a, b) => {
  const rank = { A: 0, B: 1, C: 2 };
  if (rank[a.tier] !== rank[b.tier]) return rank[a.tier] - rank[b.tier];
  if (a.tier === 'A') return TIER_A_SLUGS.indexOf(a.slug) - TIER_A_SLUGS.indexOf(b.slug);
  return a.slug.localeCompare(b.slug);
});

fs.writeFileSync(path.join(QA_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

const orphanCsv = [
  'slug,raw_category,directory_mapped_category,in_header_category_menu,manual_incoming_related,guide_links,issues',
  ...orphanRows.map((r) => r.map(csvEscape).join(',')),
].join('\n');
fs.writeFileSync(path.join(QA_DIR, 'orphans.csv'), orphanCsv + '\n');

const policyCsv = [
  'slug,category,severity,flag_type,evidence,recommended_action',
  ...policyRows.map((r) => r.map(csvEscape).join(',')),
].join('\n');
fs.writeFileSync(path.join(QA_DIR, 'policy-flags.csv'), policyCsv + '\n');

console.log(`Generated qa/manifest.json (${manifest.length} tools), qa/orphans.csv (${orphanRows.length} rows), qa/policy-flags.csv (${policyRows.length} rows).`);
