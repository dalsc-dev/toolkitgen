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

export const UTM_GA4_PRESETS: PresetConfig[] = [
  {
    toolId: 'utm_ga4_campaign_suite',
    preset: 'bulk-utm-builder-validator',
    label: 'Bulk UTM Builder',
    name: 'Bulk UTM Builder & Naming-Convention Validator',
    title: 'Bulk UTM Builder & Naming Validator | Toolkit Gen',
    description:
      'Generate multi-row UTM campaign URLs enforcing lowercase naming rules while preserving existing query params and #hash fragments locally.',
    quickAnswer:
      'Inconsistent UTM capitalization (LinkedIn vs. linkedin) splits GA4 acquisition reports into fragmented rows. Paste multiple URLs and campaign parameters here to generate validated, lowercase UTM links with preserved query parameters and #hash fragments locally.',
    queryParams: { preset: 'bulk-utm-builder-validator', tab: 'utm' },
    howTo: [
      { name: 'Enter comma-separated campaign rows', text: 'List base URL, source, medium, campaign, and optional content per line.' },
      { name: 'Keep lowercase enforcement enabled', text: 'Prevents GA4 case-sensitivity fragmentation across channels.' },
      { name: 'Download Bulk UTM CSV', text: 'Export UTF-8 BOM CSV ready for Google Sheets, Meta Ads, or HubSpot.' },
    ],
    faq: [
      {
        q: 'Does adding UTM parameters overwrite existing query params or #hash fragments?',
        a: 'No. Non-tracking query parameters (like ?plan=pro) and #hash fragments (like #faq) are preserved cleanly.',
      },
    ],
    articleHtml: makeTable(
      'GA4 default channel grouping UTM conventions table',
      'GA4 Default Channel Grouping UTM Conventions',
      'Use lowercase, standardized utm_medium values so GA4 assigns traffic to the right channel automatically.',
      ['Channel', 'utm_medium', 'utm_source Example'],
      [
        ['Paid Social', 'paid-social / cpc', 'linkedin, meta, tiktok'],
        ['Email Marketing', 'email', 'newsletter, hubspot, klaviyo'],
        ['Paid Search', 'cpc / ppc', 'google, bing'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'utm_ga4_campaign_suite',
    preset: 'utm-tracking-parameter-stripper',
    label: 'UTM Stripper',
    name: 'Bulk UTM, fbclid & gclid Tracking Parameter Stripper',
    title: 'UTM, fbclid & gclid Parameter Stripper | Toolkit Gen',
    description:
      'Strip utm_*, fbclid, gclid, msclkid, and mc_eid tracking parameters in bulk while preserving functional query params and #hash locally.',
    quickAnswer:
      'Paste messy marketing URLs here to strip utm_*, fbclid, gclid, msclkid, mc_eid, and igshid tracking tokens in bulk. Functional parameters (such as ?plan=pro or ?page=2) and #hash anchors stay completely intact.',
    queryParams: { preset: 'utm-tracking-parameter-stripper', tab: 'strip' },
    howTo: [
      { name: 'Paste one or more tracking-heavy URLs', text: 'Drop links copied from newsletters, social feeds, or ad managers.' },
      { name: 'Review removed parameter counts', text: 'Confirm tracking tokens were stripped while functional params stayed intact.' },
      { name: 'Copy clean canonical URLs', text: 'Share clean, short links in docs, PRs, or CRM records.' },
    ],
    faq: [
      {
        q: 'Which tracking parameters are removed automatically?',
        a: 'All utm_* parameters plus fbclid, gclid, dclid, gbraid, wbraid, msclkid, mc_eid, mc_cid, igshid, yclid, _hsenc, and _hsmi.',
      },
    ],
    articleHtml: makeTable(
      'Tracking parameters stripped reference table',
      'Common Ad & Email Tracking Parameters Stripped',
      'Click-ID and attribution tokens removed without breaking functional URLs.',
      ['Parameter', 'Origin Platform', 'Safe to Strip?'],
      [
        ['utm_source / medium / campaign', 'Google Analytics / Ad Managers', 'Yes (attribution only)'],
        ['fbclid / igshid', 'Meta (Facebook / Instagram)', 'Yes'],
        ['gclid / gbraid / wbraid', 'Google Ads', 'Yes'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'utm_ga4_campaign_suite',
    preset: 'robots-txt-meta-noindex-tester',
    label: 'Robots.txt & Meta',
    name: 'RFC 9309 Robots.txt & Pasted Head Meta-Robots Tester',
    title: 'Robots.txt & Meta-Robots Noindex Tester | Toolkit Gen',
    description:
      'Test robots.txt Allow/Disallow rules per RFC 9309 (wildcards, $ anchors, Allow tie-break) and inspect pasted <head> HTML for noindex locally.',
    quickAnswer:
      'A single misconfigured Disallow rule or accidental meta robots noindex tag can de-index key landing pages. Test your robots.txt rules strictly per RFC 9309 (longest match, Allow wins ties, * wildcards, $ anchors) and audit pasted <head> HTML via DOMParser locally.',
    queryParams: { preset: 'robots-txt-meta-noindex-tester', tab: 'robots' },
    howTo: [
      { name: 'Paste your robots.txt and target URL path', text: 'Enter a User-agent (e.g., Googlebot) and path to evaluate RFC 9309 rule matching.' },
      { name: 'Paste your page <head> HTML', text: 'DOMParser safely checks canonical, meta robots noindex, and og:title/og:image tags.' },
      { name: 'Fix accidental blocks before deploy', text: 'Verify ALLOWED status and zero unintended noindex directives.' },
    ],
    faq: [
      {
        q: 'Who wins when Allow and Disallow rules have the exact same length in robots.txt?',
        a: 'Per RFC 9309 Section 2.2.2, the most specific (longest) match wins, and if Allow and Disallow tie in length, Allow takes precedence.',
      },
    ],
    articleHtml: makeTable(
      'RFC 9309 robots.txt precedence rules table',
      'RFC 9309 Robots.txt Precedence & Wildcard Rules',
      'Key matching rules implemented by Googlebot and Bingbot.',
      ['Rule Pattern', 'Behavior', 'Example'],
      [
        ['Longest Match', 'Longer path prefix overrides shorter rule', 'Allow: /admin/public beats Disallow: /admin/'],
        ['Equal Length Tie', 'Allow overrides Disallow', 'Allow: /a/ beats Disallow: /a/'],
        ['Wildcard (*) & End ($)', 'Matches any substring / exact end of URL', 'Disallow: /*.pdf$'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'utm_ga4_campaign_suite',
    preset: 'ga4-event-payload-validator',
    label: 'GA4 Payload Check',
    name: 'GA4 Event & Measurement Protocol Payload Validator',
    title: 'GA4 Event & Measurement Payload Validator | Toolkit Gen',
    description:
      'Validate GA4 event names (<=40 chars, non-reserved), parameter counts (<=25), and string value lengths (<=100 chars) locally.',
    quickAnswer:
      'Google Analytics 4 silently drops or truncates events that exceed 40-character names, use invalid leading digits, pack >25 parameters, or pass >100-character string values. Validate and format your GA4 Measurement Protocol JSON payloads locally before shipping.',
    queryParams: { preset: 'ga4-event-payload-validator', tab: 'ga4' },
    howTo: [
      { name: 'Paste your GA4 event or Measurement Protocol JSON', text: 'Drop a single event object or full events[] array locally.' },
      { name: 'Check GA4 limits and reserved names', text: 'Inspect 40-char name limits, 25-param caps, and 100-char value rules.' },
      { name: 'Fix errors before pushing to production', text: 'Ensure green VALID GA4 PAYLOAD status before deploying analytics code.' },
    ],
    faq: [
      {
        q: 'What is the maximum string length for a GA4 event parameter value?',
        a: 'Standard GA4 properties enforce a 100-character limit on event parameter values (longer strings are truncated).',
      },
    ],
    articleHtml: makeTable(
      'GA4 event collection limits reference table',
      'Google Analytics 4 Event & Parameter Limits',
      'Official GA4 schema ceilings checked locally.',
      ['GA4 Constraint', 'Standard Limit', 'Violation Result'],
      [
        ['Event Name Length', '<= 40 chars (starts with letter)', 'Event dropped'],
        ['Parameters per Event', '<= 25 custom parameters', 'Extra parameters ignored'],
        ['Parameter Value Length', '<= 100 characters', 'Silently truncated'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
