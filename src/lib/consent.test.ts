import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

const EXPECTED_EEA_UK_CH_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU',
  'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'CH', 'GB',
];

function extractConsentScript(): string {
  const layoutPath = path.resolve(process.cwd(), 'src', 'layouts', 'BaseLayout.astro');
  const src = fs.readFileSync(layoutPath, 'utf8');
  const match = src.match(/<!-- Google Consent Mode v2[\s\S]*?<script is:inline>([\s\S]*?)<\/script>/);
  if (!match) {
    throw new Error('Could not locate Google Consent Mode v2 inline script in BaseLayout.astro');
  }
  return match[1];
}

function runConsentScript(opts: { hostname: string; pathname?: string; storedConsent?: string | null }) {
  const code = extractConsentScript();
  const dataLayer: any[][] = [];
  const appendedScripts: string[] = [];

  const sandbox: any = {
    window: {
      location: {
        hostname: opts.hostname,
        pathname: opts.pathname || '/tool/ble_rssi_meter',
      },
      dataLayer,
    },
    localStorage: {
      getItem: (key: string) => (key === 'tg_cookie_consent_v2' ? (opts.storedConsent ?? null) : null),
    },
    document: {
      createElement: () => ({ async: false, src: '' }),
      head: {
        appendChild: (el: { src: string }) => {
          appendedScripts.push(el.src);
        },
      },
    },
    Date,
  };

  vm.runInNewContext(code, sandbox);
  // Convert Arguments objects pushed into dataLayer into plain arrays
  const calls = sandbox.window.dataLayer.map((args: IArguments) => Array.from(args));
  return { calls, appendedScripts };
}

describe('Google Consent Mode v2 (Region-Scoped EEA/UK/CH)', () => {
  it('runs regional denied + global granted consent defaults strictly before gtag config', () => {
    const { calls, appendedScripts } = runConsentScript({ hostname: 'toolkitgen.com' });

    const defaultCalls = calls
      .map((c: any[], idx: number) => ({ c, idx }))
      .filter(({ c }: { c: any[] }) => c[0] === 'consent' && c[1] === 'default');
    const configIdx = calls.findIndex((c: any[]) => c[0] === 'config');

    expect(defaultCalls).toHaveLength(2);
    expect(configIdx).toBeGreaterThan(defaultCalls[1].idx);

    // 1. Regional EEA/UK/CH denied default (all 32 ISO codes)
    const regionalPayload = defaultCalls[0].c[2];
    expect(regionalPayload.region).toHaveLength(32);
    expect(regionalPayload.region).toEqual(EXPECTED_EEA_UK_CH_REGIONS);
    expect(regionalPayload.ad_storage).toBe('denied');
    expect(regionalPayload.analytics_storage).toBe('denied');
    expect(regionalPayload.ad_user_data).toBe('denied');
    expect(regionalPayload.ad_personalization).toBe('denied');
    expect(regionalPayload.wait_for_update).toBe(500);

    // 2. Rest of World granted default
    const globalPayload = defaultCalls[1].c[2];
    expect(globalPayload.region).toBeUndefined();
    expect(globalPayload.ad_storage).toBe('granted');
    expect(globalPayload.analytics_storage).toBe('granted');
    expect(globalPayload.ad_user_data).toBe('granted');
    expect(globalPayload.ad_personalization).toBe('granted');
    expect(globalPayload.wait_for_update).toBe(500);

    // Advanced Consent Mode: gtag.js always loads on production
    expect(appendedScripts[0]).toBe('https://www.googletagmanager.com/gtag/js?id=G-NKR6PVM0M9');
  });

  it('honors stored Essential Only refusal via gtag consent update before config', () => {
    const { calls } = runConsentScript({
      hostname: 'toolkitgen.com',
      storedConsent: JSON.stringify({ analytics: false, ads: false }),
    });

    const updateIdx = calls.findIndex((c: any[]) => c[0] === 'consent' && c[1] === 'update');
    const configIdx = calls.findIndex((c: any[]) => c[0] === 'config');

    expect(updateIdx).toBeGreaterThan(-1);
    expect(updateIdx).toBeLessThan(configIdx);
    expect(calls[updateIdx][2]).toEqual({
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
  });

  it('disables GA4 completely on non-production / preview hostnames', () => {
    const { calls, appendedScripts } = runConsentScript({ hostname: '127.0.0.1' });
    expect(calls).toHaveLength(0);
    expect(appendedScripts).toHaveLength(0);
  });
});
