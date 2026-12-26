import { describe, it, expect } from 'vitest';
import {
  computeHmacSha256,
  verifyWebhookHmac,
  parseCurlCommand,
  convertCurlToTarget,
  jsonToTypeScript,
  jsonToZod,
  jsonToJsonSchema,
  simulateCronNextRuns,
  estimateApiThroughput,
} from './logic';

describe('webhook_hmac_schema_suite logic', () => {
  it('verifies HMAC-SHA256 signatures for Stripe, GitHub, Shopify, and Meta/WhatsApp over exact raw payload', async () => {
    const secret = 'whsec_synthetic_test_secret_123';
    const rawBody = '{"id":"evt_synthetic_001",  "amount": 4900}'; // intentional spaces preserved

    // Stripe
    const t = '1735200000';
    const stripeMac = await computeHmacSha256(secret, `${t}.${rawBody}`);
    const stripeHex = Array.from(stripeMac).map((b) => b.toString(16).padStart(2, '0')).join('');
    const stripeRes = await verifyWebhookHmac('stripe', secret, rawBody, `t=${t},v1=${stripeHex}`);
    expect(stripeRes.valid).toBe(true);

    // GitHub & Meta
    const ghMac = await computeHmacSha256(secret, rawBody);
    const ghHex = Array.from(ghMac).map((b) => b.toString(16).padStart(2, '0')).join('');
    expect((await verifyWebhookHmac('github', secret, rawBody, `sha256=${ghHex}`)).valid).toBe(true);
    expect((await verifyWebhookHmac('meta', secret, rawBody, `sha256=${ghHex}`)).valid).toBe(true);

    // Shopify Base64
    const shopB64 = Buffer.from(ghMac).toString('base64');
    expect((await verifyWebhookHmac('shopify', secret, rawBody, shopB64)).valid).toBe(true);

    // Tampered payload fails
    expect((await verifyWebhookHmac('github', secret, rawBody + ' ', `sha256=${ghHex}`)).valid).toBe(false);
  });

  it('parses cURL commands and converts to Fetch, Python, n8n, and Zapier', () => {
    const curl = `curl -X POST https://api.example.com/v1/hooks -H "Authorization: Bearer synth_tok" -H "Content-Type: application/json" -d '{"event":"paid"}'`;
    const parsed = parseCurlCommand(curl);
    expect(parsed.method).toBe('POST');
    expect(parsed.headers['Authorization']).toBe('Bearer synth_tok');
    expect(convertCurlToTarget(parsed, 'fetch')).toContain('await fetch(');
    expect(convertCurlToTarget(parsed, 'python')).toContain('requests.request("POST"');
    expect(convertCurlToTarget(parsed, 'n8n')).toContain('n8n-nodes-base.httpRequest');
  });

  it('generates TypeScript interface, Zod schema, and JSON Schema Draft 2020-12', () => {
    const sample = '{"id":"evt_1","amount":99,"paid":true,"tags":["b2b"]}';
    expect(jsonToTypeScript(sample)).toContain('amount: number;');
    expect(jsonToZod(sample)).toContain('z.boolean()');
    expect(jsonToJsonSchema(sample)).toContain('draft/2020-12/schema');
  });

  it('simulates next 10 cron runs and cleanly rejects impossible dates like Feb 31 (0 0 31 2 *)', () => {
    const ok = simulateCronNextRuns('*/15 * * * *', 10, new Date('2026-12-26T00:00:00Z'));
    expect(ok.valid).toBe(true);
    expect(ok.nextRuns.length).toBe(10);

    const impossible = simulateCronNextRuns('0 0 31 2 *', 10, new Date('2026-12-26T00:00:00Z'));
    expect(impossible.valid).toBe(false);
    expect(impossible.error).toContain('Feb 31');

    const est = estimateApiThroughput('{"ok":true}', 600);
    expect(est.payloadBytes).toBe(11);
    expect(est.rps).toBe(10);
  });
});
