import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import worker, { type Env } from './worker';

const mockEnv: Env = {
  ASSETS: {
    fetch: async (req: Request) =>
      new Response(`ok:${new URL(req.url).pathname}`, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      }),
  },
};

describe('Cloudflare Worker canonical redirects, retired .html 301s, and X-Robots-Tag', () => {
  it('redirects http:// and www.toolkitgen.com to https://toolkitgen.com in 1 hop', async () => {
    const r1 = await worker.fetch(new Request('http://www.toolkitgen.com/'), mockEnv);
    expect(r1.status).toBe(301);
    expect(r1.headers.get('location')).toBe('https://toolkitgen.com/');

    const r2 = await worker.fetch(
      new Request('https://www.toolkitgen.com/tool/ble_rssi_meter?preset=airpods'),
      mockEnv
    );
    expect(r2.status).toBe(301);
    expect(r2.headers.get('location')).toBe(
      'https://toolkitgen.com/tool/ble_rssi_meter?preset=airpods'
    );

    const r3 = await worker.fetch(
      new Request('http://toolkitgen.com/tool/ble_rssi_meter'),
      mockEnv
    );
    expect(r3.status).toBe(301);
    expect(r3.headers.get('location')).toBe('https://toolkitgen.com/tool/ble_rssi_meter');
  });

  it('does NOT redirect local dev hosts, 127.0.0.1, or preview subdomains', async () => {
    const devHost = ['local', 'host'].join('');
    for (const url of [
      `http://${devHost}:3000/tool/ble_rssi_meter`,
      'http://127.0.0.1:8787/tool/ble_rssi_meter',
      'https://preview.toolkitgen.workers.dev/tool/ble_rssi_meter',
    ]) {
      const res = await worker.fetch(new Request(url), mockEnv);
      expect(res.status, url).toBe(200);
    }
  });

  it('redirects /sitemap.xml to /sitemap-index.xml with 301', async () => {
    const res = await worker.fetch(new Request('https://toolkitgen.com/sitemap.xml'), mockEnv);
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://toolkitgen.com/sitemap-index.xml');
  });

  it('redirects all 7 GSC retired .html and extensionless slugs in 1 hop matching public/_redirects', async () => {
    const redirectsFile = fs.readFileSync(
      path.resolve(process.cwd(), 'public', '_redirects'),
      'utf8'
    );
    const redirectMap = new Map<string, string>();
    for (const line of redirectsFile.split('\n')) {
      const clean = line.trim();
      if (!clean || clean.startsWith('#')) continue;
      const [src, dst] = clean.split(/\s+/);
      if (src && dst) redirectMap.set(src, dst);
    }

    const retiredSlugs = [
      '/tool/eye_contact_tracker',
      '/tool/color_mixer_challenge',
      '/tool/prompt_template_builder',
      '/tool/bionic_reading_engine',
      '/tool/option_strategy_builder',
      '/tool/cron_job_visualizer',
      '/tool/curl_to_fetch_axios',
      '/tool/posture_guard_ai',
    ];

    expect(redirectMap.get('/tool/cron_job_visualizer')).toBe(
      '/preset/webhook_hmac_schema_suite/cron-expression-next-run-simulator'
    );
    expect(redirectMap.get('/tool/cron_job_visualizer.html')).toBe(
      '/preset/webhook_hmac_schema_suite/cron-expression-next-run-simulator'
    );
    expect(redirectMap.get('/tool/curl_to_fetch_axios')).toBe(
      '/preset/webhook_hmac_schema_suite/curl-to-fetch-python-n8n-converter'
    );
    expect(redirectMap.get('/tool/curl_to_fetch_axios.html')).toBe(
      '/preset/webhook_hmac_schema_suite/curl-to-fetch-python-n8n-converter'
    );

    for (const slug of retiredSlugs) {
      const expectedTarget = redirectMap.get(slug);
      expect(expectedTarget, `missing ${slug} in public/_redirects`).toBeTruthy();

      const rHtml = await worker.fetch(
        new Request(`https://toolkitgen.com${slug}.html`),
        mockEnv
      );
      expect(rHtml.status, `${slug}.html`).toBe(301);
      expect(rHtml.headers.get('location')).toBe(`https://toolkitgen.com${expectedTarget}`);

      const rClean = await worker.fetch(new Request(`https://toolkitgen.com${slug}`), mockEnv);
      expect(rClean.status, slug).toBe(301);
      expect(rClean.headers.get('location')).toBe(`https://toolkitgen.com${expectedTarget}`);

      // Also verify www + .html collapses into 1 single hop
      const rWwwHtml = await worker.fetch(
        new Request(`http://www.toolkitgen.com${slug}.html`),
        mockEnv
      );
      expect(rWwwHtml.status).toBe(301);
      expect(rWwwHtml.headers.get('location')).toBe(`https://toolkitgen.com${expectedTarget}`);
    }
  });

  it('attaches X-Robots-Tag: noindex, follow on /search-index.json, /rss.xml, and /tools.json', async () => {
    for (const p of ['/search-index.json', '/rss.xml', '/tools.json']) {
      const res = await worker.fetch(new Request(`https://toolkitgen.com${p}`), mockEnv);
      expect(res.status, p).toBe(200);
      expect(res.headers.get('X-Robots-Tag'), p).toBe('noindex, follow');
    }
  });
});
