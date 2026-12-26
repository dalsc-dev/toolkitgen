import { useState, useEffect } from 'preact/hooks';
import {
  parseDmarcXml,
  extractDmarcFileBytes,
  parseRawEmailHeaders,
  sanitizeBimiSvg,
  auditColdEmailSpam,
} from './logic';

interface Props {
  initialPreset?: string;
  initialTab?: EmailTab;
}

type EmailTab = 'dmarc' | 'headers' | 'bimi' | 'spam';

const SYNTHETIC_DMARC = `<?xml version="1.0" encoding="UTF-8"?>
<feedback>
  <report_metadata>
    <org_name>example-mail-reporter</org_name>
    <report_id>2026-12-26-synthetic-001</report_id>
  </report_metadata>
  <policy_published>
    <domain>example.com</domain>
    <p>reject</p>
  </policy_published>
  <record>
    <row>
      <source_ip>198.51.100.14</source_ip>
      <count>142</count>
      <policy_evaluated><disposition>none</disposition><dkim>pass</dkim><spf>pass</spf></policy_evaluated>
    </row>
    <identifiers><header_from>example.com</header_from></identifiers>
  </record>
  <record>
    <row>
      <source_ip>203.0.113.42</source_ip>
      <count>18</count>
      <policy_evaluated><disposition>reject</disposition><dkim>fail</dkim><spf>fail</spf></policy_evaluated>
    </row>
    <identifiers><header_from>example.com</header_from></identifiers>
  </record>
</feedback>`;

const SYNTHETIC_HEADERS = `From: billing@example.com
To: ops@example.org
Subject: Synthetic Invoice Notification #402
Authentication-Results: mx.example.org; spf=pass smtp.mailfrom=example.com; dkim=pass header.d=example.com; dmarc=pass
Received: from relay2.example.org (203.0.113.10) by mx.example.org; Fri, 26 Dec 2026 10:00:06 +0000
Received: from mail.example.com (198.51.100.14) by relay2.example.org; Fri, 26 Dec 2026 10:00:02 +0000`;

const SYNTHETIC_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="18" fill="#0f172a"/>
  <circle cx="50" cy="50" r="28" fill="#38bdf8"/>
</svg>`;

const PRESET_TABS: Record<string, EmailTab> = {
  'dmarc-xml-report-visualizer': 'dmarc',
  'email-header-analyzer-spf-dkim': 'headers',
  'bimi-svg-tiny-ps-validator': 'bimi',
  'cold-email-spam-word-checker': 'spam',
};

export default function EmailDmarcIsland({ initialPreset, initialTab }: Props) {
  const [tab, setTab] = useState<EmailTab>(
    initialTab || (initialPreset && PRESET_TABS[initialPreset]) || 'dmarc'
  );
  const [dmarcXml, setDmarcXml] = useState(SYNTHETIC_DMARC);
  const [rawHeaders, setRawHeaders] = useState(SYNTHETIC_HEADERS);
  const [rawSvg, setRawSvg] = useState(SYNTHETIC_SVG);
  const [emailSubject, setEmailSubject] = useState('Quick question about Q2 data hygiene');
  const [emailBody, setEmailBody] = useState(
    'Hi Alex,\n\nWe built a local CSV tool for finance teams. Reply "stop" to opt-out anytime.\nhttps://example.com/demo'
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [copyMsg, setCopyMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) setTab(PRESET_TABS[p]);
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      parseDmarcXml,
      parseRawEmailHeaders,
      sanitizeBimiSvg,
      auditColdEmailSpam,
    };
  }, [initialPreset]);

  const dmarcReport = parseDmarcXml(dmarcXml);
  const headerReport = parseRawEmailHeaders(rawHeaders);
  const bimiResult = sanitizeBimiSvg(rawSvg);
  const spamResult = auditColdEmailSpam(emailSubject, emailBody);

  const handleDmarcUpload = async (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    setErrorMsg('');
    try {
      const buf = new Uint8Array(await f.arrayBuffer());
      const xml = await extractDmarcFileBytes(f.name, buf);
      setDmarcXml(xml);
      setTab('dmarc');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not extract uploaded DMARC report.');
    }
  };

  const downloadSanitizedSvg = () => {
    if (!bimiResult.sanitizedSvg) return;
    const blob = new Blob([bimiResult.sanitizedSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bimi-tiny-ps.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const map: Record<EmailTab, string> = {
      dmarc: 'dmarc-xml-report-visualizer',
      headers: 'email-header-analyzer-spf-dkim',
      bimi: 'bimi-svg-tiny-ps-validator',
      spam: 'cold-email-spam-word-checker',
    };
    const url = `${window.location.origin}/tool/email_dmarc_header_analyzer?preset=${map[tab]}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopyMsg('Share link copied');
      setTimeout(() => setCopyMsg(''), 2200);
    });
  };

  const handleExportAuditPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 760, 350);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('Toolkit Gen - DMARC, Header & BIMI Audit Card', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Local Browser Processing - Reports Never Leave Device | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(
      `DMARC (${dmarcReport.domain}, p=${dmarcReport.policy}): ${dmarcReport.passRatePct}% Aligned (${dmarcReport.alignedPassMessages}/${dmarcReport.totalMessages})`,
      32,
      132
    );
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(
      `Header Auth: SPF=${headerReport.spf.toUpperCase()} | DKIM=${headerReport.dkim.toUpperCase()} | DMARC=${headerReport.dmarc.toUpperCase()} (${headerReport.hops.length} hops)`,
      32,
      170
    );
    ctx.fillText(
      `BIMI Tiny-PS Compliant: ${bimiResult.compliant ? 'YES' : 'NEEDS FIX'} | Spam Risk Score: ${spamResult.score}/100`,
      32,
      206
    );

    const a = document.createElement('a');
    a.download = 'email-dmarc-audit.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div data-testid="email-dmarc-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">DMARC XML, Raw Header, BIMI SVG &amp; Spam Analyzer</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Local Browser Processing - Parses .xml, .gz &amp; .zip Reports Offline (No Live DNS/RBL Queries)
          </p>
        </div>
        <label class="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold cursor-pointer">
          Upload DMARC (.xml / .gz / .zip)
          <input type="file" accept=".xml,.gz,.zip" onChange={handleDmarcUpload} class="hidden" />
        </label>
      </div>

      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['dmarc', '1. DMARC XML / GZ / ZIP'],
            ['headers', '2. Raw Email Headers'],
            ['bimi', '3. BIMI SVG Tiny PS'],
            ['spam', '4. Cold Email Spam Check'],
          ] as Array<[EmailTab, string]>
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

      <div class="p-5 space-y-5">
        {tab === 'dmarc' && (
          <div class="space-y-4">
            <div data-testid="dmarc-summary-stats" class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Domain / Policy</div>
                <div class="text-sm font-black text-slate-900">{dmarcReport.domain} (p={dmarcReport.policy})</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Total Messages</div>
                <div class="text-lg font-black text-slate-900">{dmarcReport.totalMessages}</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Aligned Pass Rate</div>
                <div class="text-lg font-black text-emerald-700">{dmarcReport.passRatePct}%</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Source IPs</div>
                <div class="text-lg font-black text-indigo-700">{dmarcReport.records.length}</div>
              </div>
            </div>
            <div class="overflow-x-auto rounded-xl border border-slate-200">
              <table class="min-w-full text-left text-xs">
                <thead class="bg-slate-900 text-white">
                  <tr>
                    <th class="px-3 py-2">Source IP</th>
                    <th class="px-3 py-2">Count</th>
                    <th class="px-3 py-2">DKIM</th>
                    <th class="px-3 py-2">SPF</th>
                    <th class="px-3 py-2">Disposition</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  {dmarcReport.records.map((r, i) => (
                    <tr key={i}>
                      <td class="px-3 py-2 font-mono font-bold">{r.sourceIp}</td>
                      <td class="px-3 py-2 font-mono">{r.count}</td>
                      <td class={`px-3 py-2 font-bold uppercase ${r.dkimResult === 'pass' ? 'text-emerald-700' : 'text-rose-700'}`}>{r.dkimResult}</td>
                      <td class={`px-3 py-2 font-bold uppercase ${r.spfResult === 'pass' ? 'text-emerald-700' : 'text-rose-700'}`}>{r.spfResult}</td>
                      <td class="px-3 py-2 font-mono">{r.disposition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <textarea
              value={dmarcXml}
              onInput={(e) => setDmarcXml((e.target as HTMLTextAreaElement).value)}
              rows={4}
              class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
              aria-label="DMARC XML content"
            />
          </div>
        )}

        {tab === 'headers' && (
          <div class="space-y-4 text-xs">
            <textarea
              value={rawHeaders}
              onInput={(e) => setRawHeaders((e.target as HTMLTextAreaElement).value)}
              rows={5}
              class="w-full rounded-xl border border-slate-300 p-3 font-mono"
              aria-label="Raw email headers"
            />
            <div class="grid grid-cols-3 gap-3 text-center">
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">SPF</div>
                <div class="text-sm font-black uppercase text-slate-900">{headerReport.spf}</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">DKIM</div>
                <div class="text-sm font-black uppercase text-slate-900">{headerReport.dkim}</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">DMARC</div>
                <div class="text-sm font-black uppercase text-slate-900">{headerReport.dmarc}</div>
              </div>
            </div>
            <div class="overflow-x-auto rounded-xl border border-slate-200">
              <table class="min-w-full text-left text-xs">
                <thead class="bg-slate-900 text-white">
                  <tr>
                    <th class="px-3 py-2">Hop</th>
                    <th class="px-3 py-2">From -&gt; By</th>
                    <th class="px-3 py-2">Delay</th>
                    <th class="px-3 py-2">Timestamp</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  {headerReport.hops.map((h) => (
                    <tr key={h.index}>
                      <td class="px-3 py-2 font-mono font-bold">#{h.index}</td>
                      <td class="px-3 py-2 font-mono">{h.from} -&gt; {h.by}</td>
                      <td class="px-3 py-2 font-mono">{h.deltaSec !== null ? `+${h.deltaSec}s` : 'Origin'}</td>
                      <td class="px-3 py-2 text-slate-600">{h.timestamp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'bimi' && (
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div class="space-y-3">
              <textarea
                value={rawSvg}
                onInput={(e) => setRawSvg((e.target as HTMLTextAreaElement).value)}
                rows={7}
                class="w-full rounded-xl border border-slate-300 p-3 font-mono"
                aria-label="Raw SVG input"
              />
              <button
                type="button"
                onClick={downloadSanitizedSvg}
                class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
              >
                Download Sanitized BIMI Tiny-PS SVG
              </button>
            </div>
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div class="font-bold text-slate-900">
                Sanitized Preview ({bimiResult.compliant ? 'BIMI Tiny-PS Ready' : 'Review Issues'})
              </div>
              {bimiResult.sanitizedSvg && (
                <div class="w-28 h-28 bg-white rounded-full p-2 border border-slate-200 mx-auto overflow-hidden flex items-center justify-center">
                  <img
                    src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(bimiResult.sanitizedSvg)}`}
                    alt="Sanitized BIMI Tiny-PS SVG preview"
                    class="w-full h-full object-contain"
                  />
                </div>
              )}
              {bimiResult.fixesApplied.length > 0 && (
                <div class="text-emerald-800">
                  <strong>Auto-fixes:</strong> {bimiResult.fixesApplied.join(' ')}
                </div>
              )}
              {bimiResult.issues.length > 0 && (
                <div class="text-amber-900">
                  <strong>Warnings:</strong> {bimiResult.issues.join(' ')}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'spam' && (
          <div class="space-y-4 text-xs">
            <label class="block">
              <span class="font-bold text-slate-700">Email Subject</span>
              <input
                value={emailSubject}
                onInput={(e) => setEmailSubject((e.target as HTMLInputElement).value)}
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label class="block">
              <span class="font-bold text-slate-700">Email Body</span>
              <textarea
                value={emailBody}
                onInput={(e) => setEmailBody((e.target as HTMLTextAreaElement).value)}
                rows={5}
                class="mt-1 w-full rounded-xl border border-slate-300 p-3"
              />
            </label>
            <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div>
                Spam Risk Score: <strong>{spamResult.score}/100</strong> | Words: <strong>{spamResult.wordCount}</strong> | Links: <strong>{spamResult.linkCount}</strong> ({spamResult.linkDensityPct}%)
              </div>
              <div>
                Triggered Phrases: <strong>{spamResult.triggeredWords.join(', ') || 'None'}</strong>
              </div>
              {spamResult.warnings.length > 0 && (
                <div class="text-amber-900">{spamResult.warnings.join(' ')}</div>
              )}
            </div>
          </div>
        )}

        <div class="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
          <strong>Offline Scope Note:</strong> This utility inspects uploaded DMARC reports (.xml/.gz/.zip), pasted
          headers, BIMI SVGs, and copy strictly inside local browser memory. It does not query live DNS TXT records or
          external IP blacklists.
        </div>

        {errorMsg && (
          <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">{errorMsg}</div>
        )}

        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={handleExportAuditPng} class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800">
            Export Audit Card (PNG)
          </button>
          <button type="button" onClick={handleCopyShareLink} class="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50">
            Copy Shareable Preset Link
          </button>
          {copyMsg && <span class="text-xs font-semibold text-emerald-700">{copyMsg}</span>}
        </div>

        {!errorMsg && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need Multi-Domain DMARC Dashboards, Automated Alerts, or Team Access?</strong>{' '}
              Join the early B2B Pro waitlist for deliverability &amp; IT teams.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20Email%20DMARC%20Header%20Analyzer"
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
