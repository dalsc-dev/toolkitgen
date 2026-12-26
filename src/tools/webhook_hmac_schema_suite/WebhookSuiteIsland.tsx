import { useState, useEffect } from 'preact/hooks';
import {
  verifyWebhookHmac,
  parseCurlCommand,
  convertCurlToTarget,
  jsonToTypeScript,
  jsonToZod,
  jsonToJsonSchema,
  simulateCronNextRuns,
  estimateApiThroughput,
  type WebhookProvider,
  type HmacVerifyResult,
} from './logic';

interface Props {
  initialPreset?: string;
  initialTab?: HookTab;
}

type HookTab = 'hmac' | 'curl' | 'schema' | 'cron' | 'rate';

const SAMPLE_PAYLOAD = '{"id":"evt_synthetic_001","type":"invoice.paid","amount":4900,"currency":"usd","paid":true}';
const SAMPLE_CURL = `curl -X POST https://api.example.com/v1/webhooks \\
  -H "Authorization: Bearer synth_example_token" \\
  -H "Content-Type: application/json" \\
  -d '${SAMPLE_PAYLOAD}'`;

const PRESET_TABS: Record<string, HookTab> = {
  'webhook-hmac-signature-verifier': 'hmac',
  'curl-to-fetch-python-n8n-converter': 'curl',
  'json-to-typescript-zod-schema': 'schema',
  'cron-expression-next-run-simulator': 'cron',
};

export default function WebhookSuiteIsland({ initialPreset, initialTab }: Props) {
  const [tab, setTab] = useState<HookTab>(
    initialTab || (initialPreset && PRESET_TABS[initialPreset]) || 'hmac'
  );
  const [provider, setProvider] = useState<WebhookProvider>('stripe');
  const [secret, setSecret] = useState('whsec_synthetic_demo_secret');
  const [stripeTs, setStripeTs] = useState('1735200000');
  const [rawBody, setRawBody] = useState(SAMPLE_PAYLOAD);
  const [headerSig, setHeaderSig] = useState('');
  const [hmacRes, setHmacRes] = useState<HmacVerifyResult | null>(null);

  const [curlInput, setCurlInput] = useState(SAMPLE_CURL);
  const [curlTarget, setCurlTarget] = useState<'fetch' | 'python' | 'n8n' | 'zapier'>('fetch');

  const [jsonInput, setJsonInput] = useState(SAMPLE_PAYLOAD);
  const [schemaTarget, setSchemaTarget] = useState<'ts' | 'zod' | 'jsonschema'>('ts');

  const [cronExpr, setCronExpr] = useState('*/15 * * * *');
  const [rpm, setRpm] = useState(600);
  const [copyMsg, setCopyMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) setTab(PRESET_TABS[p]);
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      verifyWebhookHmac,
      parseCurlCommand,
      convertCurlToTarget,
      jsonToTypeScript,
      jsonToZod,
      jsonToJsonSchema,
      simulateCronNextRuns,
      estimateApiThroughput,
    };
  }, [initialPreset]);

  useEffect(() => {
    let active = true;
    verifyWebhookHmac(provider, secret, rawBody, headerSig, stripeTs)
      .then((res) => {
        if (active) setHmacRes(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [provider, secret, rawBody, headerSig, stripeTs]);

  const parsedCurl = parseCurlCommand(curlInput);
  const convertedCurl = convertCurlToTarget(parsedCurl, curlTarget);

  let schemaOutput = '';
  let schemaError = '';
  try {
    if (schemaTarget === 'ts') schemaOutput = jsonToTypeScript(jsonInput);
    else if (schemaTarget === 'zod') schemaOutput = jsonToZod(jsonInput);
    else schemaOutput = jsonToJsonSchema(jsonInput);
  } catch (e: any) {
    schemaError = e?.message || 'Invalid JSON payload';
  }

  const cronRes = simulateCronNextRuns(cronExpr, 10);
  const rateEst = estimateApiThroughput(rawBody, rpm);
  const hasError = Boolean(schemaError || (tab === 'cron' && !cronRes.valid));

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const map: Record<HookTab, string> = {
      hmac: 'webhook-hmac-signature-verifier',
      curl: 'curl-to-fetch-python-n8n-converter',
      schema: 'json-to-typescript-zod-schema',
      cron: 'cron-expression-next-run-simulator',
      rate: 'webhook-hmac-signature-verifier',
    };
    const url = `${window.location.origin}/tool/webhook_hmac_schema_suite?preset=${map[tab]}`;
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
    ctx.fillText('Toolkit Gen - Webhook HMAC, cURL & Cron Audit Card', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Local WebCrypto Processing - Secrets Never Leave Browser | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`HMAC Provider: ${provider.toUpperCase()} | Verified: ${hmacRes?.valid ? 'MATCH' : 'AWAITING HEADER'}`, 32, 130);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '14px monospace';
    ctx.fillText(`Cron (${cronExpr}): ${cronRes.valid ? `Next ${cronRes.nextRuns[0]}` : 'INVALID'}`, 32, 168);
    ctx.fillText(`Payload: ${rateEst.payloadBytes} bytes @ ${rpm} req/min = ${rateEst.gbPerMonth} GB/month`, 32, 204);

    const a = document.createElement('a');
    a.download = 'webhook-dev-audit.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div data-testid="webhook-suite-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">Webhook HMAC, cURL, JSON Schema &amp; Cron Suite</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Local WebCrypto Processing - Secrets &amp; Payloads Never Leave Your Browser
          </p>
        </div>
        <span class="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-bold border border-indigo-400/40">
          WebCrypto HMAC
        </span>
      </div>

      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['hmac', '1. HMAC Verifier'],
            ['curl', '2. cURL Converter'],
            ['schema', '3. JSON -> TS / Zod'],
            ['cron', '4. Cron Simulator'],
            ['rate', '5. Rate-Limit Calc'],
          ] as Array<[HookTab, string]>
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
        {tab === 'hmac' && (
          <div class="space-y-4 text-xs">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="block">
                <span class="font-bold text-slate-700">Webhook Provider</span>
                <select value={provider} onChange={(e) => setProvider((e.target as HTMLSelectElement).value as WebhookProvider)} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 bg-white">
                  <option value="stripe">Stripe (t.rawBody Hex)</option>
                  <option value="github">GitHub (sha256= Hex)</option>
                  <option value="shopify">Shopify (Base64 HMAC)</option>
                  <option value="meta">WhatsApp / Meta (sha256= Hex)</option>
                </select>
              </label>
              <label class="block">
                <span class="font-bold text-slate-700">Signing Secret (In-Memory Only)</span>
                <input type="text" value={secret} onInput={(e) => setSecret((e.target as HTMLInputElement).value)} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 font-mono" />
              </label>
              {provider === 'stripe' && (
                <label class="block">
                  <span class="font-bold text-slate-700">Stripe Timestamp (t=)</span>
                  <input type="text" value={stripeTs} onInput={(e) => setStripeTs((e.target as HTMLInputElement).value)} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 font-mono" />
                </label>
              )}
            </div>
            <label class="block">
              <span class="font-bold text-slate-700">Exact Raw Request Body (Byte-Preserved, Never Re-Serialized)</span>
              <textarea value={rawBody} onInput={(e) => setRawBody((e.target as HTMLTextAreaElement).value)} rows={4} class="mt-1 w-full rounded-xl border border-slate-300 p-3 font-mono" />
            </label>
            <label class="block">
              <span class="font-bold text-slate-700">Received Signature Header (Optional to Verify Match)</span>
              <input
                type="text"
                value={headerSig}
                onInput={(e) => setHeaderSig((e.target as HTMLInputElement).value)}
                placeholder="Paste Stripe-Signature, X-Hub-Signature-256, or X-Shopify-Hmac-Sha256"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
              />
            </label>
            {hmacRes && (
              <div data-testid="hmac-output-box" class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 font-mono">
                <div>
                  Expected Signature: <strong class="text-indigo-700 break-all">{hmacRes.expectedSignature}</strong>
                </div>
                <div>
                  Verification:{' '}
                  <strong class={hmacRes.valid ? 'text-emerald-700' : 'text-amber-800'}>
                    {hmacRes.valid ? 'SIGNATURE VALID (Constant-Time Match)' : 'Paste header signature above or copy computed signature'}
                  </strong>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'curl' && (
          <div class="space-y-4 text-xs">
            <div class="flex flex-wrap items-center gap-3">
              <label class="font-bold text-slate-700">
                Target Language / Workflow:
                <select value={curlTarget} onChange={(e) => setCurlTarget((e.target as HTMLSelectElement).value as any)} class="ml-2 rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white">
                  <option value="fetch">JavaScript fetch()</option>
                  <option value="python">Python requests</option>
                  <option value="n8n">n8n HTTP Request Node JSON</option>
                  <option value="zapier">Zapier Custom Webhook Config</option>
                </select>
              </label>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea value={curlInput} onInput={(e) => setCurlInput((e.target as HTMLTextAreaElement).value)} rows={7} class="w-full rounded-xl border border-slate-300 p-3 font-mono" aria-label="cURL command input" />
              <pre class="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono overflow-x-auto whitespace-pre-wrap">{convertedCurl}</pre>
            </div>
          </div>
        )}

        {tab === 'schema' && (
          <div class="space-y-4 text-xs">
            <div class="flex flex-wrap gap-2">
              {(['ts', 'zod', 'jsonschema'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSchemaTarget(t)}
                  class={`px-3 py-1.5 rounded-lg font-bold ${schemaTarget === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                >
                  {t === 'ts' ? 'TypeScript Interface' : t === 'zod' ? 'Zod Schema' : 'JSON Schema (2020-12)'}
                </button>
              ))}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea value={jsonInput} onInput={(e) => setJsonInput((e.target as HTMLTextAreaElement).value)} rows={7} class="w-full rounded-xl border border-slate-300 p-3 font-mono" aria-label="JSON sample input" />
              <pre class="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono overflow-x-auto whitespace-pre-wrap">
                {schemaError || schemaOutput}
              </pre>
            </div>
          </div>
        )}

        {tab === 'cron' && (
          <div class="space-y-4 text-xs">
            <label class="block">
              <span class="font-bold text-slate-700">5-Field Cron Expression (minute hour day-of-month month day-of-week)</span>
              <input value={cronExpr} onInput={(e) => setCronExpr((e.target as HTMLInputElement).value)} class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm" />
            </label>
            {cronRes.valid ? (
              <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div class="font-bold text-emerald-800">{cronRes.summary}</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono">
                  {cronRes.nextRuns.map((run, i) => (
                    <div key={i} class="bg-white px-2.5 py-1.5 rounded border border-slate-200">
                      #{i + 1}: {run}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold">{cronRes.error}</div>
            )}
          </div>
        )}

        {tab === 'rate' && (
          <div class="space-y-4 text-xs">
            <label class="block">
              <span class="font-bold text-slate-700">Requests per Minute (RPM): {rpm}</span>
              <input type="number" min={1} value={rpm} onInput={(e) => setRpm(Math.max(1, Number((e.target as HTMLInputElement).value)))} class="mt-1 w-40 rounded-lg border border-slate-300 px-3 py-1.5 font-mono" />
            </label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Payload Size</div>
                <div class="text-lg font-black text-slate-900">{rateEst.payloadBytes} B</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Sustained RPS</div>
                <div class="text-lg font-black text-indigo-700">{rateEst.rps}/s</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Hourly Egress</div>
                <div class="text-lg font-black text-slate-900">{rateEst.mbPerHour} MB</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Monthly Egress</div>
                <div class="text-lg font-black text-emerald-700">{rateEst.gbPerMonth} GB</div>
              </div>
            </div>
          </div>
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

        {!hasError && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need Team Webhook Replay Logs, CI Schema Checks, or Saved API Collections?</strong>{' '}
              Join the early B2B Pro waitlist.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20Webhook%20HMAC%20Schema%20Suite"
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
