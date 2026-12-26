export type WebhookProvider = 'stripe' | 'github' | 'shopify' | 'meta';

export interface HmacVerifyResult {
  provider: WebhookProvider;
  expectedSignature: string;
  providedSignature: string;
  valid: boolean;
  signedPayloadPreview: string;
}

export interface ParsedCurl {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  auth: string;
  useGetQuery: boolean;
}

export interface CronSimResult {
  valid: boolean;
  summary: string;
  nextRuns: string[];
  error?: string;
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof btoa === 'function') {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  return Buffer.from(bytes).toString('base64');
}

export async function computeHmacSha256(secret: string, message: string): Promise<Uint8Array> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return new Uint8Array(sig);
}

/**
 * Verifies webhook HMAC-SHA256 signatures strictly over the exact raw payload string
 * (no JSON re-serialization).
 */
export async function verifyWebhookHmac(
  provider: WebhookProvider,
  secret: string,
  rawBody: string,
  headerSignature: string,
  stripeTimestamp = ''
): Promise<HmacVerifyResult> {
  let signedMessage = rawBody;
  let provided = (headerSignature || '').trim();

  if (provider === 'stripe') {
    let t = stripeTimestamp.trim();
    const parts = provided.split(',').map((p) => p.trim());
    for (const p of parts) {
      if (p.startsWith('t=') && !t) t = p.slice(2);
      if (p.startsWith('v1=')) provided = p.slice(3);
    }
    signedMessage = `${t}.${rawBody}`;
  }

  const macBytes = await computeHmacSha256(secret, signedMessage);
  let expectedSignature = '';
  let compareProvided = provided;

  if (provider === 'shopify') {
    expectedSignature = bytesToBase64(macBytes);
  } else if (provider === 'github' || provider === 'meta') {
    expectedSignature = `sha256=${bytesToHex(macBytes)}`;
    if (!compareProvided.startsWith('sha256=') && /^[0-9a-fA-F]{64}$/.test(compareProvided)) {
      compareProvided = `sha256=${compareProvided.toLowerCase()}`;
    } else {
      compareProvided = compareProvided.toLowerCase();
    }
  } else {
    // Stripe v1 hex
    expectedSignature = bytesToHex(macBytes);
    compareProvided = compareProvided.toLowerCase();
  }

  const valid = Boolean(secret) && constantTimeEqual(expectedSignature, compareProvided);
  return {
    provider,
    expectedSignature,
    providedSignature: compareProvided,
    valid,
    signedPayloadPreview: signedMessage.slice(0, 80),
  };
}

function tokenizeShell(input: string): string[] {
  const cleaned = (input || '').replace(/\\\r?\n/g, ' ');
  const tokens: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < cleaned.length) {
        cur += cleaned[++i];
      } else if (ch === quote) {
        quote = null;
      } else {
        cur += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur) {
        tokens.push(cur);
        cur = '';
      }
    } else {
      cur += ch;
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
}

export function parseCurlCommand(raw: string): ParsedCurl {
  const tokens = tokenizeShell(raw);
  let method = '';
  let url = '';
  const headers: Record<string, string> = {};
  const dataParts: string[] = [];
  let auth = '';
  let useGetQuery = false;

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === 'curl') continue;
    if (t === '-X' || t === '--request') {
      method = (tokens[++i] || 'GET').toUpperCase();
    } else if (t === '-H' || t === '--header') {
      const h = tokens[++i] || '';
      const sep = h.indexOf(':');
      if (sep > 0) headers[h.slice(0, sep).trim()] = h.slice(sep + 1).trim();
    } else if (t === '-d' || t === '--data' || t === '--data-raw' || t === '--data-binary') {
      dataParts.push(tokens[++i] || '');
    } else if (t === '-u' || t === '--user') {
      auth = tokens[++i] || '';
    } else if (t === '-G' || t === '--get') {
      useGetQuery = true;
    } else if (!t.startsWith('-') && !url) {
      url = t;
    }
  }

  const body = dataParts.join('&');
  if (!method) method = body && !useGetQuery ? 'POST' : 'GET';
  if (useGetQuery && body && url) {
    url = url.includes('?') ? `${url}&${body}` : `${url}?${body}`;
  }
  return { method, url: url || 'https://api.example.com/v1/events', headers, body: useGetQuery ? '' : body, auth, useGetQuery };
}

export function convertCurlToTarget(parsed: ParsedCurl, target: 'fetch' | 'python' | 'n8n' | 'zapier'): string {
  const hdrs = { ...parsed.headers };
  if (parsed.auth) {
    const b64 = typeof btoa === 'function' ? btoa(parsed.auth) : Buffer.from(parsed.auth).toString('base64');
    hdrs['Authorization'] = `Basic ${b64}`;
  }

  if (target === 'fetch') {
    const opts: Record<string, unknown> = { method: parsed.method, headers: hdrs };
    if (parsed.body) opts.body = parsed.body;
    return `const res = await fetch(${JSON.stringify(parsed.url)}, ${JSON.stringify(opts, null, 2)});\nconst data = await res.json();`;
  }
  if (target === 'python') {
    const lines = [
      'import requests',
      `url = ${JSON.stringify(parsed.url)}`,
      `headers = ${JSON.stringify(hdrs, null, 2)}`,
    ];
    if (parsed.body) {
      lines.push(`payload = ${JSON.stringify(parsed.body)}`);
      lines.push(`resp = requests.request(${JSON.stringify(parsed.method)}, url, headers=headers, data=payload, timeout=15)`);
    } else {
      lines.push(`resp = requests.request(${JSON.stringify(parsed.method)}, url, headers=headers, timeout=15)`);
    }
    lines.push('print(resp.status_code, resp.text)');
    return lines.join('\n');
  }
  if (target === 'n8n') {
    return JSON.stringify(
      {
        nodeType: 'n8n-nodes-base.httpRequest',
        parameters: {
          method: parsed.method,
          url: parsed.url,
          sendHeaders: Object.keys(hdrs).length > 0,
          headerParameters: {
            parameters: Object.entries(hdrs).map(([name, value]) => ({ name, value })),
          },
          sendBody: Boolean(parsed.body),
          body: parsed.body || undefined,
        },
      },
      null,
      2
    );
  }
  return JSON.stringify(
    {
      zapierAction: 'Webhooks by Zapier - Custom Request',
      method: parsed.method,
      url: parsed.url,
      headers: hdrs,
      data: parsed.body || undefined,
    },
    null,
    2
  );
}

export function jsonToTypeScript(raw: string, rootName = 'WebhookPayload'): string {
  const obj = JSON.parse(raw);
  const infer = (val: unknown, indent = 2): string => {
    if (val === null) return 'null';
    if (Array.isArray(val)) return val.length ? `${infer(val[0], indent)}[]` : 'unknown[]';
    if (typeof val === 'object') {
      const pad = ' '.repeat(indent);
      const closePad = ' '.repeat(indent - 2);
      const entries = Object.entries(val as Record<string, unknown>).map(
        ([k, v]) => `${pad}${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${infer(v, indent + 2)};`
      );
      return `{\n${entries.join('\n')}\n${closePad}}`;
    }
    return typeof val;
  };
  return `export interface ${rootName} ${infer(obj, 2)}`;
}

export function jsonToZod(raw: string, rootName = 'webhookPayloadSchema'): string {
  const obj = JSON.parse(raw);
  const infer = (val: unknown): string => {
    if (val === null) return 'z.null()';
    if (Array.isArray(val)) return val.length ? `z.array(${infer(val[0])})` : 'z.array(z.unknown())';
    if (typeof val === 'object') {
      const entries = Object.entries(val as Record<string, unknown>).map(
        ([k, v]) => `  ${JSON.stringify(k)}: ${infer(v)},`
      );
      return `z.object({\n${entries.join('\n')}\n})`;
    }
    if (typeof val === 'number') return 'z.number()';
    if (typeof val === 'boolean') return 'z.boolean()';
    return 'z.string()';
  };
  return `import { z } from 'zod';\n\nexport const ${rootName} = ${infer(obj)};`;
}

export function jsonToJsonSchema(raw: string): string {
  const obj = JSON.parse(raw);
  const infer = (val: unknown): Record<string, unknown> => {
    if (val === null) return { type: 'null' };
    if (Array.isArray(val)) return { type: 'array', items: val.length ? infer(val[0]) : {} };
    if (typeof val === 'object') {
      const props: Record<string, unknown> = {};
      const required: string[] = [];
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        props[k] = infer(v);
        required.push(k);
      }
      return { type: 'object', properties: props, required };
    }
    if (typeof val === 'number') return { type: Number.isInteger(val) ? 'integer' : 'number' };
    return { type: typeof val };
  };
  return JSON.stringify(
    { $schema: 'https://json-schema.org/draft/2020-12/schema', title: 'WebhookPayload', ...infer(obj) },
    null,
    2
  );
}

function parseCronField(expr: string, min: number, max: number): Set<number> | null {
  const out = new Set<number>();
  for (const part of expr.split(',')) {
    const [rangePart, stepPart] = part.trim().split('/');
    const step = stepPart ? Number(stepPart) : 1;
    if (!Number.isInteger(step) || step <= 0) return null;

    if (rangePart === '*') {
      for (let v = min; v <= max; v += step) out.add(v);
    } else if (rangePart.includes('-')) {
      const [aStr, bStr] = rangePart.split('-');
      const a = Number(aStr);
      const b = Number(bStr);
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < min || b > max || a > b) return null;
      for (let v = a; v <= b; v += step) out.add(v);
    } else {
      const v = Number(rangePart);
      if (!Number.isInteger(v) || v < min || v > max) return null;
      out.add(v);
    }
  }
  return out.size > 0 ? out : null;
}

/**
 * Simulates next N runs of a 5-field cron expression (min hour dom month dow)
 * with a strict 4-year bounded search horizon so impossible dates like `0 0 31 2 *`
 * fail cleanly instead of hanging.
 */
export function simulateCronNextRuns(
  expression: string,
  count = 10,
  startDate = new Date('2026-12-26T00:00:00Z')
): CronSimResult {
  const parts = (expression || '').trim().split(/\s+/);
  if (parts.length !== 5) {
    return { valid: false, summary: '', nextRuns: [], error: 'Cron must have exactly 5 fields: minute hour day month weekday.' };
  }
  const mins = parseCronField(parts[0], 0, 59);
  const hours = parseCronField(parts[1], 0, 23);
  const doms = parseCronField(parts[2], 1, 31);
  const months = parseCronField(parts[3], 1, 12);
  const dows = parseCronField(parts[4], 0, 6);

  if (!mins || !hours || !doms || !months || !dows) {
    return { valid: false, summary: '', nextRuns: [], error: 'Invalid cron field range or syntax.' };
  }

  const nextRuns: string[] = [];
  const cursor = new Date(startDate.getTime());
  cursor.setUTCSeconds(0, 0);
  cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);

  const maxDateMs = startDate.getTime() + 4 * 366 * 24 * 60 * 60 * 1000;
  let steps = 0;
  const MAX_STEPS = 200000;

  while (nextRuns.length < count && cursor.getTime() <= maxDateMs && steps < MAX_STEPS) {
    steps++;
    const mo = cursor.getUTCMonth() + 1;
    if (!months.has(mo)) {
      cursor.setUTCMonth(cursor.getUTCMonth() + 1, 1);
      cursor.setUTCHours(0, 0, 0, 0);
      continue;
    }
    const dom = cursor.getUTCDate();
    const dow = cursor.getUTCDay();
    if (!doms.has(dom) || !dows.has(dow)) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      cursor.setUTCHours(0, 0, 0, 0);
      continue;
    }
    const hr = cursor.getUTCHours();
    if (!hours.has(hr)) {
      cursor.setUTCHours(hr + 1, 0, 0, 0);
      continue;
    }
    const mn = cursor.getUTCMinutes();
    if (!mins.has(mn)) {
      cursor.setUTCMinutes(mn + 1, 0, 0);
      continue;
    }
    nextRuns.push(cursor.toISOString().replace('T', ' ').slice(0, 16) + ' UTC');
    cursor.setUTCMinutes(mn + 1, 0, 0);
  }

  if (nextRuns.length === 0) {
    return {
      valid: false,
      summary: '',
      nextRuns: [],
      error: 'No valid date matched within 4-year search horizon (impossible calendar date such as Feb 31).',
    };
  }

  return {
    valid: true,
    summary: `Valid 5-field cron (${parts.join(' ')}) — found ${nextRuns.length} upcoming UTC run(s).`,
    nextRuns,
  };
}

export function estimateApiThroughput(payload: string, requestsPerMinute: number) {
  const payloadBytes = new TextEncoder().encode(payload || '').length;
  const rps = Number((requestsPerMinute / 60).toFixed(2));
  const mbPerHour = Number(((payloadBytes * requestsPerMinute * 60) / (1024 * 1024)).toFixed(3));
  const gbPerMonth = Number(((mbPerHour * 24 * 30) / 1024).toFixed(2));
  return { payloadBytes, rps, mbPerHour, gbPerMonth };
}
