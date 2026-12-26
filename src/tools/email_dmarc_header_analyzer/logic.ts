export interface DmarcRecordRow {
  sourceIp: string;
  count: number;
  disposition: string;
  dkimResult: string;
  spfResult: string;
  headerFrom: string;
  alignedPass: boolean;
}

export interface DmarcReportSummary {
  orgName: string;
  domain: string;
  policy: string;
  totalMessages: number;
  alignedPassMessages: number;
  passRatePct: number;
  records: DmarcRecordRow[];
}

export interface EmailHop {
  index: number;
  from: string;
  by: string;
  timestamp: string;
  deltaSec: number | null;
}

export interface EmailHeaderSummary {
  from: string;
  to: string;
  subject: string;
  spf: string;
  dkim: string;
  dmarc: string;
  hops: EmailHop[];
}

export interface BimiSanitizeResult {
  sanitizedSvg: string;
  issues: string[];
  fixesApplied: string[];
  compliant: boolean;
}

export interface SpamAuditResult {
  score: number; // 0..100 risk
  wordCount: number;
  linkCount: number;
  linkDensityPct: number;
  triggeredWords: string[];
  warnings: string[];
}

const SPAM_TRIGGERS = [
  'act now',
  'buy direct',
  'click here',
  'free money',
  'urgent response',
  'risk free',
  'limited time',
  'winner',
  'no obligation',
  'earn extra cash',
];

export function parseDmarcXml(xml: string): DmarcReportSummary {
  const getTag = (block: string, tag: string) => {
    const m = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i').exec(block);
    return m ? m[1].trim() : '';
  };

  const orgName = getTag(xml, 'org_name') || 'Unknown Reporter';
  const domain = getTag(xml, 'domain') || 'example.com';
  const policy = getTag(xml, 'p') || 'none';

  const records: DmarcRecordRow[] = [];
  const recRe = /<record\b[^>]*>([\s\S]*?)<\/record>/gi;
  let m: RegExpExecArray | null;
  while ((m = recRe.exec(xml)) !== null) {
    const b = m[1];
    const sourceIp = getTag(b, 'source_ip') || '0.0.0.0';
    const count = Math.max(0, Number(getTag(b, 'count')) || 0);
    const disposition = getTag(b, 'disposition') || 'none';
    const policyEval = /<policy_evaluated\b[^>]*>([\s\S]*?)<\/policy_evaluated>/i.exec(b)?.[1] || b;
    const dkimResult = (getTag(policyEval, 'dkim') || 'fail').toLowerCase();
    const spfResult = (getTag(policyEval, 'spf') || 'fail').toLowerCase();
    const headerFrom = getTag(b, 'header_from') || domain;
    const alignedPass = dkimResult === 'pass' || spfResult === 'pass';
    records.push({ sourceIp, count, disposition, dkimResult, spfResult, headerFrom, alignedPass });
  }

  const totalMessages = records.reduce((s, r) => s + r.count, 0);
  const alignedPassMessages = records.filter((r) => r.alignedPass).reduce((s, r) => s + r.count, 0);
  const passRatePct = totalMessages > 0 ? Number(((alignedPassMessages / totalMessages) * 100).toFixed(1)) : 0;

  return { orgName, domain, policy, totalMessages, alignedPassMessages, passRatePct, records };
}

/**
 * Extracts text from a .xml, .gz (gzip), or single-entry .zip (deflate-raw or stored) ArrayBuffer
 * using native Web DecompressionStream with zero external dependencies.
 */
export async function extractDmarcFileBytes(filename: string, bytes: Uint8Array): Promise<string> {
  const lower = filename.toLowerCase();
  const isGzip = lower.endsWith('.gz') || (bytes[0] === 0x1f && bytes[1] === 0x8b);
  const isZip = lower.endsWith('.zip') || (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04);

  if (isGzip) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('This browser does not support DecompressionStream for .gz extraction.');
    }
    const ds = new DecompressionStream('gzip');
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    return await new Response(stream).text();
  }

  if (isZip) {
    // Parse standard PK\x03\x04 local file header (first entry)
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bytes.byteLength < 30 || view.getUint32(0, true) !== 0x04034b50) {
      throw new Error('Unsupported or corrupted .zip archive.');
    }
    const flags = view.getUint16(6, true);
    if (flags & 1) throw new Error('Encrypted .zip archives are not supported.');
    const method = view.getUint16(8, true);
    let compSize = view.getUint32(18, true);
    const nameLen = view.getUint16(26, true);
    const extraLen = view.getUint16(28, true);
    const dataStart = 30 + nameLen + extraLen;

    // If data descriptor bit (bit 3) is set and compSize === 0, scan for central dir / next PK header
    if (compSize === 0) {
      let endIdx = bytes.byteLength;
      for (let i = dataStart; i < bytes.byteLength - 4; i++) {
        if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && (bytes[i + 2] === 0x01 || bytes[i + 2] === 0x07)) {
          endIdx = i;
          break;
        }
      }
      compSize = Math.max(0, endIdx - dataStart);
    }

    const payload = bytes.slice(dataStart, dataStart + compSize);
    if (method === 0) {
      return new TextDecoder().decode(payload);
    }
    if (method === 8) {
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('This browser does not support DecompressionStream for .zip extraction.');
      }
      const ds = new DecompressionStream('deflate-raw');
      const stream = new Blob([payload]).stream().pipeThrough(ds);
      return await new Response(stream).text();
    }
    throw new Error(`Unsupported .zip compression method (${method}). Please unzip and upload the .xml file.`);
  }

  return new TextDecoder().decode(bytes);
}

export function parseRawEmailHeaders(raw: string): EmailHeaderSummary {
  // Unfold RFC 5322 folded continuation lines
  const unfolded = (raw || '').replace(/\r?\n[ \t]+/g, ' ');
  const lines = unfolded.split(/\r?\n/).filter(Boolean);

  let from = '';
  let to = '';
  let subject = '';
  let authHeader = '';
  const receivedLines: string[] = [];

  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const name = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (name === 'from' && !from) from = val;
    else if (name === 'to' && !to) to = val;
    else if (name === 'subject' && !subject) subject = val;
    else if (name === 'authentication-results') authHeader += ' ' + val;
    else if (name === 'received') receivedLines.push(val);
  }

  const pickVerdict = (key: string) => {
    const m = new RegExp(`\\b${key}=([a-zA-Z]+)`, 'i').exec(authHeader);
    return m ? m[1].toLowerCase() : 'not-found';
  };

  // Reverse Received headers so Hop 1 is the origin sender
  const chronological = [...receivedLines].reverse();
  let prevMs: number | null = null;
  const hops: EmailHop[] = chronological.map((line, i) => {
    const fromMatch = /\bfrom\s+([^\s;]+)/i.exec(line);
    const byMatch = /\bby\s+([^\s;]+)/i.exec(line);
    const semiIdx = line.lastIndexOf(';');
    const tsStr = semiIdx >= 0 ? line.slice(semiIdx + 1).trim() : '';
    const parsedMs = tsStr ? Date.parse(tsStr) : NaN;
    let deltaSec: number | null = null;
    if (Number.isFinite(parsedMs)) {
      if (prevMs !== null) deltaSec = Math.max(0, Math.round((parsedMs - prevMs) / 1000));
      prevMs = parsedMs;
    }
    return {
      index: i + 1,
      from: fromMatch?.[1] || '(origin)',
      by: byMatch?.[1] || '(unknown)',
      timestamp: tsStr || '--',
      deltaSec,
    };
  });

  return {
    from: from || '--',
    to: to || '--',
    subject: subject || '--',
    spf: pickVerdict('spf'),
    dkim: pickVerdict('dkim'),
    dmarc: pickVerdict('dmarc'),
    hops,
  };
}

/**
 * Sanitizes and converts an SVG toward BIMI SVG Tiny PS 1.2 compliance.
 * Always strips <script>, <foreignObject>, on* attributes, and external href/xlink:href
 * BEFORE any preview rendering.
 */
export function sanitizeBimiSvg(rawSvg: string): BimiSanitizeResult {
  const issues: string[] = [];
  const fixesApplied: string[] = [];

  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(rawSvg, 'image/svg+xml');
    const svg = doc.documentElement;
    if (!svg || svg.localName !== 'svg') {
      return {
        sanitizedSvg: '',
        issues: ['Invalid SVG markup: root <svg> element not found.'],
        fixesApplied: [],
        compliant: false,
      };
    }

    // Remove dangerous elements
    for (const tag of ['script', 'foreignObject', 'iframe', 'object', 'embed', 'image']) {
      const els = Array.from(svg.getElementsByTagName(tag));
      if (els.length) {
        els.forEach((el) => el.remove());
        fixesApplied.push(`Stripped ${els.length} forbidden <${tag}> element(s).`);
      }
    }

    // Strip on* handlers and external href/xlink:href
    const allEls = [svg, ...Array.from(svg.getElementsByTagName('*'))];
    for (const el of allEls) {
      for (const attr of Array.from(el.attributes)) {
        const n = attr.name.toLowerCase();
        const v = attr.value.trim();
        if (n.startsWith('on')) {
          el.removeAttribute(attr.name);
          fixesApplied.push(`Removed event attribute ${attr.name}.`);
        } else if ((n === 'href' || n === 'xlink:href') && !v.startsWith('#')) {
          el.removeAttribute(attr.name);
          fixesApplied.push(`Removed external ${attr.name} reference.`);
        }
      }
    }

    if (svg.getAttribute('version') !== '1.2') {
      svg.setAttribute('version', '1.2');
      fixesApplied.push('Set version="1.2".');
    }
    if (svg.getAttribute('baseProfile') !== 'tiny-ps') {
      svg.setAttribute('baseProfile', 'tiny-ps');
      fixesApplied.push('Set baseProfile="tiny-ps".');
    }
    if (!svg.querySelector('title')) {
      const titleEl = doc.createElementNS('http://www.w3.org/2000/svg', 'title');
      titleEl.textContent = 'Brand Logo';
      svg.insertBefore(titleEl, svg.firstChild);
      fixesApplied.push('Added required <title> element.');
    }
    if (!svg.getAttribute('viewBox')) {
      issues.push('Missing square viewBox attribute (recommended e.g. viewBox="0 0 100 100").');
    }

    const serialized = new XMLSerializer().serializeToString(svg);
    return { sanitizedSvg: serialized, issues, fixesApplied, compliant: issues.length === 0 };
  }

  // Pure-TS fallback for Node unit tests
  let out = rawSvg || '';
  if (/<script\b/i.test(out)) {
    out = out.replace(/<script\b[\s\S]*?<\/script>/gi, '');
    fixesApplied.push('Stripped forbidden <script> element(s).');
  }
  if (/<foreignObject\b/i.test(out)) {
    out = out.replace(/<foreignObject\b[\s\S]*?<\/foreignObject>/gi, '');
    fixesApplied.push('Stripped forbidden <foreignObject> element(s).');
  }
  if (/\son[a-z]+\s*=/i.test(out)) {
    out = out.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
    fixesApplied.push('Removed inline on* event attribute(s).');
  }
  if (/\s(?:xlink:)?href\s*=\s*["']https?:[^"']*["']/i.test(out)) {
    out = out.replace(/\s(?:xlink:)?href\s*=\s*["']https?:[^"']*["']/gi, '');
    fixesApplied.push('Removed external href/xlink:href reference(s).');
  }
  if (!/baseProfile="tiny-ps"/i.test(out)) {
    out = out.replace(/<svg\b/i, '<svg version="1.2" baseProfile="tiny-ps"');
    fixesApplied.push('Added version="1.2" and baseProfile="tiny-ps".');
  }
  if (!/<title\b/i.test(out)) {
    out = out.replace(/(<svg\b[^>]*>)/i, '$1<title>Brand Logo</title>');
    fixesApplied.push('Added required <title> element.');
  }
  if (!/viewBox=/i.test(out)) {
    issues.push('Missing square viewBox attribute.');
  }
  return { sanitizedSvg: out, issues, fixesApplied, compliant: issues.length === 0 };
}

export function auditColdEmailSpam(subject: string, body: string): SpamAuditResult {
  const full = `${subject}\n${body}`;
  const lower = full.toLowerCase();
  const words = body.trim() ? body.trim().split(/\s+/) : [];
  const wordCount = words.length;
  const links = body.match(/https?:\/\/[^\s)]+/gi) || [];
  const linkCount = links.length;
  const linkDensityPct = wordCount > 0 ? Number(((linkCount / wordCount) * 100).toFixed(1)) : 0;

  const triggeredWords = SPAM_TRIGGERS.filter((phrase) => lower.includes(phrase));
  const warnings: string[] = [];

  if (subject.length > 6 && subject === subject.toUpperCase()) {
    warnings.push('Subject line is ALL CAPS, which increases spam filter scoring.');
  }
  if (linkCount > 3 || linkDensityPct > 5) {
    warnings.push(`High link density (${linkCount} links across ${wordCount} words). Keep cold outreach to <= 1-2 links.`);
  }
  if (!/\b(unsubscribe|opt[\s-]?out|stop receiving)\b/i.test(body)) {
    warnings.push('No plain-text unsubscribe / opt-out cue detected.');
  }

  const rawScore = triggeredWords.length * 18 + warnings.length * 16;
  const score = Math.min(100, rawScore);
  return { score, wordCount, linkCount, linkDensityPct, triggeredWords, warnings };
}
