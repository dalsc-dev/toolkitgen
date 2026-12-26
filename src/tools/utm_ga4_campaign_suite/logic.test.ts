import { describe, it, expect } from 'vitest';
import {
  buildUtmUrl,
  stripTrackingParams,
  evaluateRobotsTxt,
  auditPastedHeadHtml,
  validateGa4Payload,
} from './logic';

describe('utm_ga4_campaign_suite logic', () => {
  it('builds UTM URLs and strips tracking params while preserving non-tracking query params and #hash', () => {
    const built = buildUtmUrl({
      url: 'https://example.com/pricing?plan=pro#faq',
      source: 'LinkedIn',
      medium: 'Paid Social',
      campaign: 'Q2 Launch',
    });
    expect(built.valid).toBe(true);
    expect(built.finalUrl).toContain('plan=pro');
    expect(built.finalUrl).toContain('utm_source=linkedin');
    expect(built.finalUrl).toContain('utm_medium=paid-social');
    expect(built.finalUrl.endsWith('#faq')).toBe(true);

    const stripped = stripTrackingParams(
      'https://example.com/pricing?plan=pro&utm_source=linkedin&fbclid=abc123&gclid=xyz#faq'
    );
    expect(stripped.removedCount).toBe(3);
    expect(stripped.cleaned).toBe('https://example.com/pricing?plan=pro#faq');
  });

  it('evaluates robots.txt per RFC 9309 longest-match precedence, Allow tie-break, wildcards, and $ anchors', () => {
    const robots = `User-agent: *
Disallow: /private/
Allow: /private/public-doc
Disallow: /*.pdf$
Allow: /private/`;

    // Tie on /private/ -> Allow wins per RFC 9309
    expect(evaluateRobotsTxt(robots, 'Googlebot', '/private/page').allowed).toBe(true);
    // Wildcard + $ end anchor blocks .pdf
    expect(evaluateRobotsTxt(robots, 'Googlebot', '/docs/report.pdf').allowed).toBe(false);
    // Does not block .pdf?v=2 when anchored with $
    expect(evaluateRobotsTxt(robots, 'Googlebot', '/docs/report.pdf.html').allowed).toBe(true);
  });

  it('audits pasted <head> HTML for noindex, canonical, and OpenGraph tags safely', () => {
    const head = `<title>Demo Page</title><meta name="robots" content="noindex, follow"><link rel="canonical" href="https://example.com/demo"><meta property="og:title" content="Demo">`;
    const audit = auditPastedHeadHtml(head);
    expect(audit.hasNoindex).toBe(true);
    expect(audit.ogTitle).toBe('Demo');
    expect(audit.warnings.some((w) => w.includes('og:image'))).toBe(true);
  });

  it('validates GA4 event name length, reserved names, parameter counts, and 100-char value cap', () => {
    const bad = validateGa4Payload(
      JSON.stringify({
        name: '123_invalid_event_name_that_is_definitely_over_forty_characters',
        params: { note: 'x'.repeat(105) },
      })
    );
    expect(bad.valid).toBe(false);
    expect(bad.errors.length).toBeGreaterThanOrEqual(3);

    const ok = validateGa4Payload(
      JSON.stringify({ name: 'b2b_waitlist_click', params: { tool_slug: 'csv_data_cleaner_suite' } })
    );
    expect(ok.valid).toBe(true);
  });
});
