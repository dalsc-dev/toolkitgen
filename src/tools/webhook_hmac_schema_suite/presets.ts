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

export const WEBHOOK_SUITE_PRESETS: PresetConfig[] = [
  {
    toolId: 'webhook_hmac_schema_suite',
    preset: 'webhook-hmac-signature-verifier',
    label: 'HMAC Verifier',
    name: 'Webhook HMAC-SHA256 Signature Verifier (Stripe, GitHub, Shopify)',
    title: 'Webhook HMAC Signature Verifier | Toolkit Gen',
    description:
      'Verify Stripe, GitHub, Shopify, and Meta/WhatsApp HMAC-SHA256 webhook signatures over exact raw payloads locally via WebCrypto.',
    quickAnswer:
      'Webhook HMAC verification fails whenever JSON middleware re-serializes whitespace before hashing. Compute and verify Stripe (t.rawBody hex), GitHub/Meta (sha256= hex), and Shopify (Base64) HMAC-SHA256 signatures strictly in your browser via WebCrypto without sending signing secrets over the network.',
    queryParams: { preset: 'webhook-hmac-signature-verifier', tab: 'hmac' },
    howTo: [
      { name: 'Choose your webhook provider', text: 'Select Stripe, GitHub, Shopify, or WhatsApp/Meta.' },
      { name: 'Paste your signing secret and raw body', text: 'Keep whitespace identical to the raw HTTP body; secrets stay strictly in browser memory.' },
      { name: 'Compare against the received header', text: 'Verify constant-time signature match locally.' },
    ],
    faq: [
      {
        q: 'Why does Stripe HMAC verification fail after JSON.parse()?',
        a: 'Stripe signs the exact raw UTF-8 bytes prefixed with timestamp (t.rawBody). Re-stringifying JSON changes spacing or key order and breaks the HMAC digest.',
      },
    ],
    articleHtml: makeTable(
      'Webhook HMAC signature formats table',
      'Webhook HMAC-SHA256 Signature Formats by Provider',
      'Exact signing payload and encoding rules verified locally via WebCrypto.',
      ['Provider', 'Header Name', 'Signed Input & Encoding'],
      [
        ['Stripe', 'Stripe-Signature', 'HMAC-SHA256(secret, `${t}.${rawBody}`) -> Hex (v1=)'],
        ['GitHub / Meta', 'X-Hub-Signature-256', 'HMAC-SHA256(secret, rawBody) -> sha256=<Hex>'],
        ['Shopify', 'X-Shopify-Hmac-Sha256', 'HMAC-SHA256(secret, rawBody) -> Base64'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'webhook_hmac_schema_suite',
    preset: 'curl-to-fetch-python-n8n-converter',
    label: 'cURL Converter',
    name: 'cURL to Fetch, Python Requests, n8n & Zapier Converter',
    title: 'cURL to Fetch, Python & n8n Converter | Toolkit Gen',
    description:
      'Convert cURL commands (-X, -H, -d, --data-raw, -u, -G) into JavaScript fetch, Python requests, n8n HTTP node JSON, or Zapier locally.',
    quickAnswer:
      'Paste any cURL snippet with headers, bearer tokens, basic auth (-u), or JSON bodies to convert it locally into JavaScript fetch(), Python requests, n8n HTTP Request JSON, or Zapier Custom Request config without exposing API credentials.',
    queryParams: { preset: 'curl-to-fetch-python-n8n-converter', tab: 'curl' },
    howTo: [
      { name: 'Paste your cURL command', text: 'Multiline backslash continuations and quoted JSON bodies are tokenized locally.' },
      { name: 'Choose Fetch, Python, n8n, or Zapier', text: 'Inspect generated code immediately in the output pane.' },
      { name: 'Copy clean client code', text: 'Drop directly into your app, script, or automation workflow.' },
    ],
    faq: [
      {
        q: 'Are Bearer tokens in my cURL command logged or uploaded?',
        a: 'No. Tokenization and code generation run strictly in browser memory with zero network requests.',
      },
    ],
    articleHtml: makeTable(
      'Supported cURL flags reference table',
      'Supported cURL Flags & Conversion Mapping',
      'Core CLI flags parsed deterministically in browser memory.',
      ['cURL Flag', 'Meaning', 'Converted Output'],
      [
        ['-X / --request', 'HTTP method (POST/PUT/DELETE)', 'method property / requests.request()'],
        ['-H / --header', 'HTTP request header', 'headers object'],
        ['-d / --data-raw', 'Request body payload', 'body / data argument'],
        ['-u / --user', 'Basic Auth user:pass', 'Authorization: Basic <base64> header'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'webhook_hmac_schema_suite',
    preset: 'json-to-typescript-zod-schema',
    label: 'JSON -> TS/Zod',
    name: 'JSON to TypeScript Interface, Zod & JSON Schema Generator',
    title: 'JSON to TypeScript, Zod & JSON Schema | Toolkit Gen',
    description:
      'Generate TypeScript interfaces, Zod runtime validators, and JSON Schema (Draft 2020-12) from sample API JSON payloads locally.',
    quickAnswer:
      'Turn any webhook or REST API JSON payload into strongly typed TypeScript interfaces, runtime Zod schemas, or JSON Schema Draft 2020-12 definitions instantaneously in your browser without sending proprietary API data to external generators.',
    queryParams: { preset: 'json-to-typescript-zod-schema', tab: 'schema' },
    howTo: [
      { name: 'Paste a sample JSON payload', text: 'Input any nested JSON object or array locally.' },
      { name: 'Switch between TypeScript, Zod, and JSON Schema', text: 'Select your target type or validation format.' },
      { name: 'Copy into your codebase', text: 'Paste directly into your TypeScript or API validation layer.' },
    ],
    faq: [
      {
        q: 'Which JSON Schema draft version is emitted?',
        a: 'The generator emits Draft 2020-12 ($schema: https://json-schema.org/draft/2020-12/schema) with inferred required properties.',
      },
    ],
    articleHtml: makeTable(
      'JSON type inference comparison table',
      'TypeScript vs. Zod vs. JSON Schema Inference',
      'How primitive and nested JSON values map across all three output formats.',
      ['JSON Value', 'TypeScript', 'Zod', 'JSON Schema'],
      [
        ['"usd"', 'string', 'z.string()', '{ "type": "string" }'],
        ['4900', 'number', 'z.number()', '{ "type": "integer" }'],
        ['true', 'boolean', 'z.boolean()', '{ "type": "boolean" }'],
        ['["b2b"]', 'string[]', 'z.array(z.string())', '{ "type": "array", "items": { "type": "string" } }'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'webhook_hmac_schema_suite',
    preset: 'cron-expression-next-run-simulator',
    label: 'Cron Simulator',
    name: 'Cron Expression Builder & Next 10 Run Simulator',
    title: 'Cron Expression & Next 10 Run Simulator | Toolkit Gen',
    description:
      'Validate standard 5-field cron expressions and simulate the next 10 UTC scheduled runs locally with bounded impossible-date protection.',
    quickAnswer:
      'Verify standard 5-field cron schedules (minute, hour, day-of-month, month, weekday) before deploying CI jobs or Cloudflare Cron Triggers. Preview the next 10 exact UTC execution timestamps locally with instant detection of impossible dates like Feb 31.',
    queryParams: { preset: 'cron-expression-next-run-simulator', tab: 'cron' },
    howTo: [
      { name: 'Enter a 5-field cron expression', text: 'Type patterns like */15 * * * * or 0 9 * * 1-5.' },
      { name: 'Inspect the next 10 UTC run timestamps', text: 'Verify exact execution dates and catch impossible schedules like 0 0 31 2 *.' },
      { name: 'Export a PNG audit card', text: 'Document your verified cron schedule for deployment PRs.' },
    ],
    faq: [
      {
        q: 'What happens if I enter an impossible cron date like 0 0 31 2 * (Feb 31)?',
        a: 'The simulator caps its search horizon at 4 years and immediately returns a clear validation error instead of hanging your browser tab.',
      },
    ],
    articleHtml: makeTable(
      'Common 5-field cron expression patterns table',
      'Common 5-Field Cron Expression Patterns',
      'Standard UTC cron syntax supported by Linux crontab, GitHub Actions, and Cloudflare Workers.',
      ['Expression', 'Schedule Meaning', 'Typical Use Case'],
      [
        ['*/15 * * * *', 'Every 15 minutes', 'Heartbeat checks & queue polling'],
        ['0 9 * * 1-5', '09:00 UTC Monday through Friday', 'Weekday business digest emails'],
        ['0 0 1 * *', '00:00 UTC on the 1st of every month', 'Monthly billing & archival jobs'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
