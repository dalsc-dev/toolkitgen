import { useState, useEffect } from 'preact/hooks';
import {
  buildUtmUrl,
  stripTrackingParams,
  evaluateRobotsTxt,
  auditPastedHeadHtml,
  validateGa4Payload,
} from './logic';

interface Props {
  initialPreset?: string;
  initialTab?: UtmTab;
}

type UtmTab = 'utm' | 'strip' | 'robots' | 'ga4';

const SAMPLE_BULK_UTM = `https://example.com/pricing?plan=pro#faq,linkedin,paid-social,q2-launch,hero-cta
https://example.com/demo,newsletter,email,q2-launch,footer-link`;

const SAMPLE_DIRTY_URLS = `https://example.com/pricing?plan=pro&utm_source=linkedin&fbclid=12345#faq
https://example.com/blog/guide?ref=docs&gclid=abcde&utm_campaign=spring`;

const SAMPLE_ROBOTS = `User-agent: *
Disallow: /admin/
Disallow: /*.pdf$
Allow: /admin/public-status`;

const SAMPLE_HEAD = `<title>Toolkit Gen B2B Suites</title>
<meta name="robots" content="index, follow" />
<link rel="canonical" href="https://example.com/b2b" />
<meta property="og:title" content="B2B Data Suites" />
<meta property="og:image" content="https://example.com/og.png" />`;

const SAMPLE_GA4 = JSON.stringify(
  {
    client_id: '555.123456',
    events: [
      {
        name: 'b2b_waitlist_click',
        params: { tool_slug: 'csv_data_cleaner_suite', placement: 'footer_cta' },
      },
    ],
  },
  null,
  2
);

const PRESET_TABS: Record<string, UtmTab> = {
  'bulk-utm-builder-validator': 'utm',
  'utm-tracking-parameter-stripper': 'strip',
  'robots-txt-meta-noindex-tester': 'robots',
  'ga4-event-payload-validator': 'ga4',
};

export default function UtmGa4Island({ initialPreset, initialTab }: Props) {
  const [tab, setTab] = useState<UtmTab>(
    initialTab || (initialPreset && PRESET_TABS[initialPreset]) || 'utm'
  );
  const [bulkUtmText, setBulkUtmText] = useState(SAMPLE_BULK_UTM);
  const [enforceLower, setEnforceLower] = useState(true);
  const [stripText, setStripText] = useState(SAMPLE_DIRTY_URLS);
  const [robotsTxt, setRobotsTxt] = useState(SAMPLE_ROBOTS);
  const [robotsUa, setRobotsUa] = useState('Googlebot');
  const [robotsPath, setRobotsPath] = useState('/admin/public-status');
  const [headHtml, setHeadHtml] = useState(SAMPLE_HEAD);
  const [ga4Json, setGa4Json] = useState(SAMPLE_GA4);
  const [copyMsg, setCopyMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) setTab(PRESET_TABS[p]);
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      buildUtmUrl,
      stripTrackingParams,
      evaluateRobotsTxt,
      auditPastedHeadHtml,
      validateGa4Payload,
    };
  }, [initialPreset]);

  const utmRows = bulkUtmText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [url = '', source = '', medium = '', campaign = '', content = ''] = line.split(',').map((s) => s.trim());
      return buildUtmUrl({ url, source, medium, campaign, content }, enforceLower);
    });

  const strippedRows = stripText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => stripTrackingParams(line));

  const robotsRes = evaluateRobotsTxt(robotsTxt, robotsUa, robotsPath);
  const headAudit = auditPastedHeadHtml(headHtml);
  const ga4Audit = validateGa4Payload(ga4Json);

  const downloadUtmCsv = () => {
    const csv =
      '\uFEFFfinal_url,valid,warnings\r\n' +
      utmRows.map((r) => `"${r.finalUrl.replace(/"/g, '""')}",${r.valid},"${r.warnings.join('; ')}"`).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulk-utm-links.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const map: Record<UtmTab, string> = {
      utm: 'bulk-utm-builder-validator',
      strip: 'utm-tracking-parameter-stripper',
      robots: 'robots-txt-meta-noindex-tester',
      ga4: 'ga4-event-payload-validator',
    };
    const url = `${window.location.origin}/tool/utm_ga4_campaign_suite?preset=${map[tab]}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopyMsg('Share link copied');
      setTimeout(() => setCopyMsg(''), 2200);
    });
  };

  const handleExportAuditPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 340;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 760, 340);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('Toolkit Gen - UTM, Robots.txt & GA4 Audit Card', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Local Browser Processing - Zero External Requests | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`UTM Links Built: ${utmRows.length} (${utmRows.filter((r) => r.valid).length} valid)`, 32, 130);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '14px monospace';
    ctx.fillText(`Robots.txt (${robotsPath}): ${robotsRes.allowed ? 'ALLOWED' : 'BLOCKED'} [${robotsRes.matchedRule}]`, 32, 168);
    ctx.fillText(`GA4 Event (${ga4Audit.eventName || '--'}): ${ga4Audit.valid ? 'VALID' : `${ga4Audit.errors.length} ERROR(S)`}`, 32, 204);

    const a = document.createElement('a');
    a.download = 'utm-ga4-audit.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const hasError = tab === 'ga4' && !ga4Audit.valid;

  return (
    <div data-testid="utm-ga4-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">Bulk UTM Builder, Robots.txt &amp; GA4 Payload Suite</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Local Browser Processing - RFC 9309 Robots Tester, DOMParser Head Audit &amp; GA4 Limits
          </p>
        </div>
        <span class="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-bold border border-indigo-400/40">
          RFC 9309 + GA4
        </span>
      </div>

      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['utm', '1. Bulk UTM Builder'],
            ['strip', '2. Tracking Stripper'],
            ['robots', '3. Robots.txt & Meta Head'],
            ['ga4', '4. GA4 Payload Validator'],
          ] as Array<[UtmTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            class={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              tab === id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div class="p-5 space-y-5 text-xs">
        {tab === 'utm' && (
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-bold text-slate-700">Rows (url,source,medium,campaign,content):</span>
              <label class="flex items-center gap-1.5 font-semibold">
                <input type="checkbox" checked={enforceLower} onChange={(e) => setEnforceLower((e.target as HTMLInputElement).checked)} />
                Enforce lowercase slugs
              </label>
            </div>
            <textarea value={bulkUtmText} onInput={(e) => setBulkUtmText((e.target as HTMLTextAreaElement).value)} rows={4} class="w-full rounded-xl border border-slate-300 p-3 font-mono" />
            <div data-testid="utm-results-list" class="space-y-2">
              {utmRows.map((r, i) => (
                <div key={i} class="p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono break-all">
                  <div class="font-bold text-slate-900">{r.finalUrl || 'Invalid URL'}</div>
                  {r.warnings.length > 0 && <div class="text-rose-700 font-sans mt-1">{r.warnings.join(' ')}</div>}
                </div>
              ))}
            </div>
            <button type="button" onClick={downloadUtmCsv} class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold">
              Download Bulk UTM CSV ({utmRows.length} rows)
            </button>
          </div>
        )}

        {tab === 'strip' && (
          <div class="space-y-4">
            <label class="block font-bold text-slate-700">Paste URLs to Strip utm_*, fbclid, gclid, mc_eid (Preserves #hash &amp; other params):</label>
            <textarea value={stripText} onInput={(e) => setStripText((e.target as HTMLTextAreaElement).value)} rows={4} class="w-full rounded-xl border border-slate-300 p-3 font-mono" />
            <div class="space-y-2">
              {strippedRows.map((r, i) => (
                <div key={i} class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap justify-between gap-2 font-mono">
                  <span class="break-all text-slate-900">{r.cleaned}</span>
                  <span class="text-emerald-700 font-bold shrink-0">-{r.removedCount} params</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'robots' && (
          <div class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-2">
                <span class="font-bold text-slate-700">Pasted robots.txt</span>
                <textarea value={robotsTxt} onInput={(e) => setRobotsTxt((e.target as HTMLTextAreaElement).value)} rows={5} class="w-full rounded-xl border border-slate-300 p-3 font-mono" />
                <div class="grid grid-cols-2 gap-2">
                  <input value={robotsUa} onInput={(e) => setRobotsUa((e.target as HTMLInputElement).value)} class="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" placeholder="User-agent" />
                  <input value={robotsPath} onInput={(e) => setRobotsPath((e.target as HTMLInputElement).value)} class="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" placeholder="/path" />
                </div>
                <div class={`p-3 rounded-xl border font-bold ${robotsRes.allowed ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                  {robotsRes.allowed ? 'ALLOWED' : 'BLOCKED'} — Matched [{robotsRes.matchedRule}] for {robotsRes.matchedAgent}
                </div>
              </div>
              <div class="space-y-2">
                <span class="font-bold text-slate-700">Pasted &lt;head&gt; HTML (Parsed Safely via DOMParser)</span>
                <textarea value={headHtml} onInput={(e) => setHeadHtml((e.target as HTMLTextAreaElement).value)} rows={5} class="w-full rounded-xl border border-slate-300 p-3 font-mono" />
                <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                  <div>Title: <strong>{headAudit.title || '--'}</strong> | Robots: <strong>{headAudit.robots || 'index (default)'}</strong></div>
                  <div>Canonical: <strong class="font-mono break-all">{headAudit.canonical || 'Missing'}</strong></div>
                  <div>OG Title: <strong>{headAudit.ogTitle || 'Missing'}</strong> | OG Image: <strong>{headAudit.ogImage ? 'Present' : 'Missing'}</strong></div>
                  {headAudit.warnings.length > 0 && <div class="text-amber-900 font-semibold">{headAudit.warnings.join(' ')}</div>}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'ga4' && (
          <div class="space-y-4">
            <textarea value={ga4Json} onInput={(e) => setGa4Json((e.target as HTMLTextAreaElement).value)} rows={7} class="w-full rounded-xl border border-slate-300 p-3 font-mono" aria-label="GA4 event JSON payload" />
            <div class={`p-4 rounded-xl border space-y-1.5 ${ga4Audit.valid ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
              <div class="font-bold">
                Event "{ga4Audit.eventName || '--'}" ({ga4Audit.paramCount}/25 params) — {ga4Audit.valid ? 'VALID GA4 PAYLOAD' : 'VALIDATION ERRORS'}
              </div>
              {ga4Audit.errors.length > 0 && <div>{ga4Audit.errors.join(' ')}</div>}
              {ga4Audit.warnings.length > 0 && <div class="text-amber-900">{ga4Audit.warnings.join(' ')}</div>}
            </div>
          </div>
        )}

        <div class="text-slate-600">
          Need scannable campaign QR codes? Open{' '}
          <a href="/tool/offline_qr_airgap" class="text-indigo-700 font-bold underline">Air-Gapped QR Generator</a> or{' '}
          <a href="/tool/gs1_digital_link_suite" class="text-indigo-700 font-bold underline">GS1 Digital Link QR Suite</a>.
        </div>

        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={handleExportAuditPng} class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800">
            Export Audit Card (PNG)
          </button>
          <button type="button" onClick={handleCopyShareLink} class="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50">
            Copy Shareable Preset Link
          </button>
          {copyMsg && <span class="text-xs font-semibold text-emerald-700">{copyMsg}</span>}
        </div>

        {!hasError && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need Team UTM Governance Taxonomies, Saved Campaign Sheets, or GA4 CI Checks?</strong>{' '}
              Join the early B2B Pro waitlist.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20UTM%20GA4%20Campaign%20Suite"
              class="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shrink-0"
            >
              Request Early Pro Access
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
