import type { PresetConfig } from '../../lib/presets';

function makeTable(ariaLabel: string, heading: string, intro: string, headers: string[], rows: string[][]): string {
  const ths = headers.map((h) => `<th class="px-5 py-3">${h}</th>`).join('');
  const trs = rows
    .map(
      (r) =>
        `<tr>${r
          .map((cell, i) => `<td class="px-5 py-3 ${i === 0 ? 'font-semibold text-slate-900' : ''}">${cell}</td>`)
          .join('')}</tr>`
    )
    .join('\n');
  return `<section class="space-y-4">
  <h2>${heading}</h2>
  <p>${intro}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${ariaLabel}">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>${ths}</tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white text-slate-700">${trs}</tbody>
    </table>
  </div>
</section>`;
}

export const EMAIL_DMARC_PRESETS: PresetConfig[] = [
  {
    toolId: 'email_dmarc_header_analyzer',
    preset: 'dmarc-xml-report-visualizer',
    label: 'DMARC XML/GZ/ZIP',
    name: 'DMARC XML, .GZ & .ZIP Aggregate Report Visualizer',
    title: 'DMARC XML, GZ & ZIP Report Visualizer | Toolkit Gen',
    description:
      'Open Google, Microsoft, and Yahoo DMARC aggregate reports (.xml, .gz, .zip) locally in your browser to inspect SPF/DKIM alignment by IP.',
    quickAnswer:
      'Email providers send daily DMARC aggregate reports as compressed .xml.gz or .zip files. Drop them here to decompress and visualize pass/fail DKIM and SPF alignment by source IP strictly inside local browser memory without uploading corporate mail logs.',
    queryParams: { preset: 'dmarc-xml-report-visualizer', tab: 'dmarc' },
    howTo: [
      { name: 'Upload your .xml, .gz, or .zip DMARC report', text: 'Native browser DecompressionStream extracts reports locally with no cloud uploads.' },
      { name: 'Audit aligned pass rate by source IP', text: 'Spot legitimate SaaS senders failing DKIM/SPF alignment before switching to p=reject.' },
      { name: 'Export a PNG audit card', text: 'Save a summary card for IT security reviews.' },
    ],
    faq: [
      {
        q: 'Can this tool open .zip DMARC reports from Google Workspace?',
        a: 'Yes. It extracts standard single-entry .zip and .gz DMARC reports locally via Web DecompressionStream.',
      },
    ],
    articleHtml: makeTable(
      'DMARC policy enforcement stages table',
      'DMARC Policy Enforcement Stages (RFC 7489)',
      'Move from monitoring to strict spoofing protection only after legitimate senders reach ~99-100% alignment.',
      ['Policy Tag', 'Receiver Action on Failure', 'Recommended Stage'],
      [
        ['p=none', 'Deliver normally, send XML reports', 'Initial visibility & sender discovery'],
        ['p=quarantine', 'Route failing mail to spam/junk', 'Staging after fixing SaaS DKIM/SPF'],
        ['p=reject', 'Block unauthenticated spoofed mail', 'Full protection + BIMI eligibility'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'email_dmarc_header_analyzer',
    preset: 'email-header-analyzer-spf-dkim',
    label: 'Header Analyzer',
    name: 'Raw Email Header & Hop Latency Analyzer',
    title: 'Raw Email Header & Hop Latency Analyzer | Toolkit Gen',
    description:
      'Parse raw RFC 5322 email headers locally to inspect Received hop latency deltas and plain-English SPF, DKIM, and DMARC verdicts.',
    quickAnswer:
      'Diagnosing delayed emails or spam-folder placement starts with raw RFC 5322 headers. Paste your email source here to trace every Received server hop chronologically with second-by-second delay deltas and SPF/DKIM/DMARC authentication verdicts locally.',
    queryParams: { preset: 'email-header-analyzer-spf-dkim', tab: 'headers' },
    howTo: [
      { name: 'Copy raw email headers', text: 'Use Show Original (Gmail) or View Message Source (Outlook) and copy the header block.' },
      { name: 'Paste into the Header Analyzer', text: 'Received hops automatically reverse into origin-to-destination chronological order.' },
      { name: 'Inspect hop delays and auth verdicts', text: 'Pinpoint which relay introduced latency and verify SPF, DKIM, and DMARC pass status.' },
    ],
    faq: [
      {
        q: 'Why are Received headers reversed in the hop table?',
        a: 'Mail servers prepend each new Received header to the top of the message, so reversing the list reveals the true sender-to-recipient delivery path.',
      },
    ],
    articleHtml: makeTable(
      'Email authentication verdicts reference table',
      'Authentication-Results Verdicts Explained',
      'Quick guide to SPF, DKIM, and DMARC header results.',
      ['Header Result', 'Meaning', 'Next Diagnostic Step'],
      [
        ['spf=pass / dkim=pass', 'Cryptographic & IP checks succeeded', 'Verify DMARC alignment (dmarc=pass)'],
        ['spf=softfail / fail', 'Sending IP missing from domain SPF TXT', 'Add authorized sender include to SPF'],
        ['dkim=fail', 'Body altered in transit or wrong selector', 'Check DKIM DNS key and forwarding relays'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'email_dmarc_header_analyzer',
    preset: 'bimi-svg-tiny-ps-validator',
    label: 'BIMI SVG Cleaner',
    name: 'BIMI SVG Tiny PS 1.2 Validator & Cleaner',
    title: 'BIMI SVG Tiny PS 1.2 Validator & Cleaner | Toolkit Gen',
    description:
      'Sanitize and convert brand logo SVGs to BIMI SVG Tiny PS 1.2 by setting baseProfile="tiny-ps", adding <title>, and stripping scripts locally.',
    quickAnswer:
      'Displaying your brand logo in Gmail and Apple Mail via BIMI requires strict SVG Tiny PS 1.2 compliance: version="1.2", baseProfile="tiny-ps", a <title> element, and zero scripts or external references. Sanitize and validate your logo SVG locally here.',
    queryParams: { preset: 'bimi-svg-tiny-ps-validator', tab: 'bimi' },
    howTo: [
      { name: 'Paste your brand logo SVG markup', text: 'Load your vector logo; scripts, on* handlers, and external links are stripped before preview.' },
      { name: 'Verify Tiny-PS 1.2 auto-fixes', text: 'Confirm version="1.2", baseProfile="tiny-ps", <title>, and square viewBox.' },
      { name: 'Download compliant BIMI SVG', text: 'Host the cleaned SVG over HTTPS and reference it in your default._bimi DNS record.' },
    ],
    faq: [
      {
        q: 'Why does BIMI reject standard Illustrator or Figma SVG exports?',
        a: 'Standard exports omit baseProfile="tiny-ps" and version="1.2" and often include unsupported attributes or external references rejected by mailbox providers.',
      },
    ],
    articleHtml: makeTable(
      'BIMI SVG Tiny PS 1.2 checklist table',
      'BIMI SVG Tiny PS 1.2 Compliance Checklist',
      'Core technical requirements enforced by Gmail, Yahoo, and Apple Mail BIMI validators.',
      ['Requirement', 'Expected Value', 'Auto-Fixed Here?'],
      [
        ['SVG Version & Profile', 'version="1.2" baseProfile="tiny-ps"', 'Yes'],
        ['Active Scripts / Handlers', 'Zero &lt;script&gt;, &lt;foreignObject&gt;, or on* attrs', 'Yes (stripped pre-render)'],
        ['Title Element', 'Non-empty &lt;title&gt; child inside &lt;svg&gt;', 'Yes'],
        ['Aspect Ratio', 'Square viewBox (1:1) centered for circular crop', 'Checked & flagged'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'email_dmarc_header_analyzer',
    preset: 'cold-email-spam-word-checker',
    label: 'Spam Checker',
    name: 'Cold Email Spam-Trigger & Link-Density Checker',
    title: 'Cold Email Spam-Word & Link Checker | Toolkit Gen',
    description:
      'Audit outbound B2B emails locally for spam trigger phrases, ALL CAPS subjects, high link density, and missing opt-out cues.',
    quickAnswer:
      'High link density, ALL CAPS subject lines, aggressive promotional phrases, and missing opt-out cues hurt B2B cold email deliverability. Paste your draft subject and body here for an instant local spam-risk score without sending copy to third-party servers.',
    queryParams: { preset: 'cold-email-spam-word-checker', tab: 'spam' },
    howTo: [
      { name: 'Enter your subject line and email draft', text: 'Paste your outreach copy locally into browser memory.' },
      { name: 'Inspect triggered phrases and link density', text: 'Keep cold outreach under 1-2 links and replace promotional trigger words.' },
      { name: 'Include a clear opt-out line', text: 'Add a lightweight plain-text reply opt-out to reduce spam complaints.' },
    ],
    faq: [
      {
        q: 'How many links are safe in a B2B cold email?',
        a: 'Keeping initial cold outreach to 0 or 1 clean link (under ~2% link-to-word ratio) reduces automated spam filtering.',
      },
    ],
    articleHtml: makeTable(
      'Cold email deliverability hygiene benchmarks table',
      'B2B Cold Email Deliverability Hygiene Benchmarks',
      'Practical copy guidelines that complement strong SPF, DKIM, and DMARC authentication.',
      ['Signal', 'Healthy Target', 'High-Risk Pattern'],
      [
        ['Links in First Touch', '0 - 1 link', '3+ links or URL shorteners'],
        ['Subject Capitalization', 'Sentence case', 'ALL CAPS / excessive punctuation'],
        ['Opt-Out Cue', 'Simple plain-text opt-out', 'No way to stop follow-ups'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
