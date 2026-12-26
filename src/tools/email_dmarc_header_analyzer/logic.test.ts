import { describe, it, expect } from 'vitest';
import {
  parseDmarcXml,
  parseRawEmailHeaders,
  sanitizeBimiSvg,
  auditColdEmailSpam,
} from './logic';

describe('email_dmarc_header_analyzer logic', () => {
  it('parses synthetic DMARC aggregate XML reports and computes alignment pass rate', () => {
    const xml = `<?xml version="1.0"?><feedback>
      <report_metadata><org_name>example-mail-reporter</org_name></report_metadata>
      <policy_published><domain>example.com</domain><p>reject</p></policy_published>
      <record><row><source_ip>198.51.100.14</source_ip><count>80</count><policy_evaluated><disposition>none</disposition><dkim>pass</dkim><spf>pass</spf></policy_evaluated></row><identifiers><header_from>example.com</header_from></identifiers></record>
      <record><row><source_ip>203.0.113.42</source_ip><count>20</count><policy_evaluated><disposition>reject</disposition><dkim>fail</dkim><spf>fail</spf></policy_evaluated></row><identifiers><header_from>example.com</header_from></identifiers></record>
    </feedback>`;
    const res = parseDmarcXml(xml);
    expect(res.domain).toBe('example.com');
    expect(res.totalMessages).toBe(100);
    expect(res.alignedPassMessages).toBe(80);
    expect(res.passRatePct).toBe(80);
  });

  it('parses raw RFC 5322 headers, Received hop latency deltas, and SPF/DKIM/DMARC verdicts', () => {
    const raw = `From: sender@example.com
To: recipient@example.org
Subject: Synthetic Delivery Trace
Authentication-Results: mx.example.org; spf=pass; dkim=pass; dmarc=pass
Received: from relay2.example.org by mx.example.org; Fri, 26 Dec 2026 10:00:05 +0000
Received: from mail.example.com by relay2.example.org; Fri, 26 Dec 2026 10:00:01 +0000`;
    const parsed = parseRawEmailHeaders(raw);
    expect(parsed.spf).toBe('pass');
    expect(parsed.dkim).toBe('pass');
    expect(parsed.dmarc).toBe('pass');
    expect(parsed.hops.length).toBe(2);
    expect(parsed.hops[1].deltaSec).toBe(4);
  });

  it('strips scripts, on* handlers, foreignObject, and external hrefs for BIMI SVG Tiny PS', () => {
    const dirty = `<svg viewBox="0 0 100 100" onload="alert(1)"><script>alert(1)</script><foreignObject>bad</foreignObject><a href="https://evil.example"><circle cx="50" cy="50" r="40" onclick="x()"/></a></svg>`;
    const res = sanitizeBimiSvg(dirty);
    expect(res.sanitizedSvg).not.toContain('<script');
    expect(res.sanitizedSvg).not.toContain('onload=');
    expect(res.sanitizedSvg).not.toContain('onclick=');
    expect(res.sanitizedSvg).not.toContain('<foreignObject');
    expect(res.sanitizedSvg).not.toContain('https://evil.example');
    expect(res.sanitizedSvg).toContain('baseProfile="tiny-ps"');
    expect(res.sanitizedSvg).toContain('<title>');
  });

  it('flags cold email spam triggers, ALL CAPS subject, and missing unsubscribe cue', () => {
    const audit = auditColdEmailSpam('URGENT RESPONSE LIMITED TIME', 'Act now and click here https://example.com/1 https://example.com/2');
    expect(audit.triggeredWords.length).toBeGreaterThanOrEqual(2);
    expect(audit.warnings.length).toBeGreaterThanOrEqual(2);
    expect(audit.score).toBeGreaterThan(40);
  });
});
