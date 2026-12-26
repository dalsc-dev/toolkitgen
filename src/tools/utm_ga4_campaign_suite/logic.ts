export interface UtmRowInput {
  url: string;
  source: string;
  medium: string;
  campaign: string;
  content?: string;
}

export interface UtmRowOutput {
  finalUrl: string;
  valid: boolean;
  warnings: string[];
}

export interface RobotsEvalResult {
  allowed: boolean;
  matchedRule: string;
  matchedAgent: string;
  matchedLength: number;
}

export interface HeadMetaAudit {
  title: string;
  canonical: string;
  robots: string;
  hasNoindex: boolean;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  warnings: string[];
}

export interface Ga4AuditResult {
  valid: boolean;
  eventName: string;
  paramCount: number;
  errors: string[];
  warnings: string[];
  formattedJson: string;
}

const TRACKING_PARAMS = new Set([
  'fbclid',
  'gclid',
  'dclid',
  'gbraid',
  'wbraid',
  'msclkid',
  'mc_eid',
  'mc_cid',
  'igshid',
  'yclid',
  '_hsenc',
  '_hsmi',
]);

const GA4_RESERVED_EVENTS = new Set([
  'ad_activeview',
  'ad_click',
  'ad_exposure',
  'ad_impression',
  'ad_query',
  'ad_reward',
  'app_clear_data',
  'app_exception',
  'app_remove',
  'app_store_refund',
  'app_update',
  'click',
  'error',
  'file_download',
  'first_open',
  'first_visit',
  'in_app_purchase',
  'page_view',
  'scroll',
  'session_start',
  'user_engagement',
]);

function slugifyUtm(val: string, forceLower: boolean): string {
  const s = (val || '').trim().replace(/\s+/g, '-');
  return forceLower ? s.toLowerCase() : s;
}

/**
 * Builds a UTM-tagged URL while preserving existing non-tracking query parameters and #hash fragments.
 */
export function buildUtmUrl(row: UtmRowInput, enforceLowercase = true): UtmRowOutput {
  const warnings: string[] = [];
  try {
    const u = new URL(row.url.trim());
    const src = slugifyUtm(row.source, enforceLowercase);
    const med = slugifyUtm(row.medium, enforceLowercase);
    const cmp = slugifyUtm(row.campaign, enforceLowercase);
    const cnt = slugifyUtm(row.content || '', enforceLowercase);

    if (!src) warnings.push('Missing utm_source.');
    if (!med) warnings.push('Missing utm_medium.');
    if (!cmp) warnings.push('Missing utm_campaign.');
    if (/[A-Z]/.test(`${row.source}${row.medium}${row.campaign}`) && !enforceLowercase) {
      warnings.push('Uppercase characters split GA4 campaign reports; lowercase is recommended.');
    }

    if (src) u.searchParams.set('utm_source', src);
    if (med) u.searchParams.set('utm_medium', med);
    if (cmp) u.searchParams.set('utm_campaign', cmp);
    if (cnt) u.searchParams.set('utm_content', cnt);

    return { finalUrl: u.toString(), valid: warnings.length === 0, warnings };
  } catch {
    return { finalUrl: '', valid: false, warnings: ['Invalid base URL (include https://).'] };
  }
}

/**
 * Strips utm_* and common ad-click tracking parameters while preserving non-tracking query params and #hash.
 */
export function stripTrackingParams(rawUrl: string): { cleaned: string; removedCount: number } {
  try {
    const u = new URL(rawUrl.trim());
    let removedCount = 0;
    const keys = Array.from(u.searchParams.keys());
    for (const k of keys) {
      const lower = k.toLowerCase();
      if (lower.startsWith('utm_') || TRACKING_PARAMS.has(lower)) {
        u.searchParams.delete(k);
        removedCount++;
      }
    }
    return { cleaned: u.toString(), removedCount };
  } catch {
    return { cleaned: rawUrl, removedCount: 0 };
  }
}

function robotsPatternToRegex(pattern: string): RegExp {
  let anchoredEnd = false;
  let p = pattern;
  if (p.endsWith('$')) {
    anchoredEnd = true;
    p = p.slice(0, -1);
  }
  const escaped = p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp(`^${escaped}${anchoredEnd ? '$' : ''}`);
}

/**
 * Evaluates a path against robots.txt strictly per RFC 9309:
 * - Selects most specific User-agent group (exact match before '*')
 * - Longest matching rule wins; Allow wins ties with Disallow
 * - Supports '*' wildcards and '$' end anchors
 */
export function evaluateRobotsTxt(robotsTxt: string, userAgent: string, pathToTest: string): RobotsEvalResult {
  const lines = (robotsTxt || '').split(/\r?\n/);
  const groups: Array<{ agents: string[]; rules: Array<{ type: 'allow' | 'disallow'; pattern: string }> }> = [];
  let current: { agents: string[]; rules: Array<{ type: 'allow' | 'disallow'; pattern: string }> } | null = null;
  let seenRuleInGroup = false;

  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const sep = line.indexOf(':');
    if (sep === -1) continue;
    const key = line.slice(0, sep).trim().toLowerCase();
    const val = line.slice(sep + 1).trim();

    if (key === 'user-agent') {
      if (!current || seenRuleInGroup) {
        current = { agents: [], rules: [] };
        groups.push(current);
        seenRuleInGroup = false;
      }
      current.agents.push(val.toLowerCase());
    } else if ((key === 'allow' || key === 'disallow') && current) {
      seenRuleInGroup = true;
      if (val !== '') {
        current.rules.push({ type: key, pattern: val });
      }
    }
  }

  const uaLower = (userAgent || '*').toLowerCase();
  const specificGroups = groups.filter((g) => g.agents.some((a) => a !== '*' && uaLower.includes(a)));
  const activeGroups = specificGroups.length > 0 ? specificGroups : groups.filter((g) => g.agents.includes('*'));
  const matchedAgent = specificGroups.length > 0 ? uaLower : '*';

  const normalizedPath = pathToTest.startsWith('/') ? pathToTest : `/${pathToTest}`;
  let bestRule: { type: 'allow' | 'disallow'; pattern: string } | null = null;
  let bestLen = -1;

  for (const grp of activeGroups) {
    for (const rule of grp.rules) {
      const re = robotsPatternToRegex(rule.pattern);
      if (re.test(normalizedPath)) {
        const len = rule.pattern.length;
        // RFC 9309: longest match wins; Allow wins ties with Disallow
        if (len > bestLen || (len === bestLen && rule.type === 'allow' && bestRule?.type === 'disallow')) {
          bestLen = len;
          bestRule = rule;
        }
      }
    }
  }

  if (!bestRule) {
    return { allowed: true, matchedRule: '(no matching rule — default allow)', matchedAgent, matchedLength: 0 };
  }
  return {
    allowed: bestRule.type === 'allow',
    matchedRule: `${bestRule.type === 'allow' ? 'Allow' : 'Disallow'}: ${bestRule.pattern}`,
    matchedAgent,
    matchedLength: bestLen,
  };
}

/**
 * Inspects pasted <head> HTML strictly via DOMParser (or pure regex fallback in Node)
 * without ever injecting raw HTML into the live DOM.
 */
export function auditPastedHeadHtml(html: string): HeadMetaAudit {
  const warnings: string[] = [];
  let title = '';
  let canonical = '';
  let robots = '';
  let ogTitle = '';
  let ogDescription = '';
  let ogImage = '';

  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    title = (doc.querySelector('title')?.textContent || '').trim();
    canonical = (doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '').trim();
    robots = (doc.querySelector('meta[name="robots"]')?.getAttribute('content') || '').trim();
    ogTitle = (doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '').trim();
    ogDescription = (doc.querySelector('meta[property="og:description"]')?.getAttribute('content') || '').trim();
    ogImage = (doc.querySelector('meta[property="og:image"]')?.getAttribute('content') || '').trim();
  } else {
    const titleM = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    title = titleM ? titleM[1].trim() : '';
    const canonM = /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i.exec(html);
    canonical = canonM ? canonM[1].trim() : '';
    const robM = /<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i.exec(html);
    robots = robM ? robM[1].trim() : '';
    const ogTM = /<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i.exec(html);
    ogTitle = ogTM ? ogTM[1].trim() : '';
    const ogDM = /<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i.exec(html);
    ogDescription = ogDM ? ogDM[1].trim() : '';
    const ogIM = /<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i.exec(html);
    ogImage = ogIM ? ogIM[1].trim() : '';
  }

  const hasNoindex = /\bnoindex\b/i.test(robots);
  if (hasNoindex) warnings.push('Page contains meta robots "noindex" — search engines will drop it.');
  if (!canonical) warnings.push('Missing <link rel="canonical"> tag.');
  if (!ogTitle) warnings.push('Missing og:title OpenGraph tag.');
  if (!ogImage) warnings.push('Missing og:image OpenGraph tag.');

  return { title, canonical, robots, hasNoindex, ogTitle, ogDescription, ogImage, warnings };
}

export function validateGa4Payload(rawJson: string): Ga4AuditResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  try {
    const parsed = JSON.parse(rawJson);
    const event = Array.isArray(parsed.events) ? parsed.events[0] : parsed;
    const name = String(event?.name || '');
    const params: Record<string, unknown> = event?.params && typeof event.params === 'object' ? event.params : {};
    const paramKeys = Object.keys(params);

    if (!name) errors.push('Missing event "name".');
    else {
      if (name.length > 40) errors.push(`Event name "${name}" exceeds 40-char GA4 limit (${name.length}).`);
      if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(name)) {
        errors.push(`Event name "${name}" must start with a letter and contain only letters, numbers, and underscores.`);
      }
      if (GA4_RESERVED_EVENTS.has(name)) {
        warnings.push(`"${name}" is a GA4 reserved/automatically collected event name.`);
      }
    }

    if (paramKeys.length > 25) {
      errors.push(`Event has ${paramKeys.length} parameters (GA4 limit is 25 per event).`);
    }

    for (const [k, v] of Object.entries(params)) {
      if (k.length > 40) errors.push(`Parameter "${k}" exceeds 40-char name limit.`);
      if (typeof v === 'string' && v.length > 100) {
        errors.push(`Parameter "${k}" string value exceeds 100-char GA4 limit (${v.length} chars).`);
      }
    }

    return {
      valid: errors.length === 0,
      eventName: name,
      paramCount: paramKeys.length,
      errors,
      warnings,
      formattedJson: JSON.stringify(parsed, null, 2),
    };
  } catch (e: any) {
    return {
      valid: false,
      eventName: '',
      paramCount: 0,
      errors: [e?.message || 'Invalid JSON payload'],
      warnings: [],
      formattedJson: '',
    };
  }
}
