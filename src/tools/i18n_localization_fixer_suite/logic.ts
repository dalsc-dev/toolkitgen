export type I18nFormat = 'json' | 'po' | 'xliff' | 'arb' | 'strings' | 'csv';

export interface PlaceholderIssue {
  key: string;
  missingInTarget: string[];
  extraInTarget: string[];
}

export interface LocaleAuditResult {
  totalSourceKeys: number;
  missingKeys: string[];
  untranslatedKeys: string[];
  unusedTargetKeys: string[];
  placeholderIssues: PlaceholderIssue[];
}

export interface IcuValidationIssue {
  key: string;
  valid: boolean;
  errors: string[];
}

export function flattenI18nObject(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('@')) continue; // skip ARB metadata keys
    const key = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenI18nObject(v as Record<string, unknown>, key));
    } else {
      out[key] = v == null ? '' : String(v);
    }
  }
  return out;
}

export function unflattenI18nObject(flat: Record<string, string>, sortKeys = true): Record<string, unknown> {
  const keys = sortKeys ? Object.keys(flat).sort() : Object.keys(flat);
  const root: Record<string, unknown> = {};
  for (const fullKey of keys) {
    const parts = fullKey.split('.');
    let cur = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (!cur[p] || typeof cur[p] !== 'object') cur[p] = {};
      cur = cur[p] as Record<string, unknown>;
    }
    cur[parts[parts.length - 1]] = flat[fullKey];
  }
  return root;
}

export function sortFlatKeys(flat: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of Object.keys(flat).sort()) out[k] = flat[k];
  return out;
}

export function parseI18n(raw: string, format: I18nFormat): Record<string, string> {
  const text = (raw || '').replace(/^\uFEFF/, '').trim();
  if (!text) return {};

  if (format === 'json' || format === 'arb') {
    const parsed = JSON.parse(text);
    return flattenI18nObject(parsed);
  }

  if (format === 'po') {
    const out: Record<string, string> = {};
    const blocks = text.split(/\r?\n\r?\n+/);
    for (const block of blocks) {
      const idMatch = /msgid\s+"((?:\\.|[^"\\])*)"/.exec(block);
      const strMatch = /msgstr\s+"((?:\\.|[^"\\])*)"/.exec(block);
      if (idMatch && idMatch[1]) {
        const k = idMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n');
        const v = strMatch ? strMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n') : '';
        out[k] = v;
      }
    }
    return out;
  }

  if (format === 'xliff') {
    const out: Record<string, string> = {};
    const unitRe = /<(?:unit|trans-unit)\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/(?:unit|trans-unit)>/gi;
    let m: RegExpExecArray | null;
    while ((m = unitRe.exec(text)) !== null) {
      const id = m[1];
      const body = m[2];
      const targetMatch = /<target\b[^>]*>([\s\S]*?)<\/target>/i.exec(body);
      const sourceMatch = /<source\b[^>]*>([\s\S]*?)<\/source>/i.exec(body);
      const val = (targetMatch?.[1] ?? sourceMatch?.[1] ?? '')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .trim();
      out[id] = val;
    }
    return out;
  }

  if (format === 'strings') {
    const out: Record<string, string> = {};
    const re = /"((?:\\.|[^"\\])*)"\s*=\s*"((?:\\.|[^"\\])*)";/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      out[m[1].replace(/\\"/g, '"')] = m[2].replace(/\\"/g, '"');
    }
    return out;
  }

  // csv (key,value)
  const out: Record<string, string> = {};
  const lines = text.split(/\r?\n/).filter(Boolean);
  for (let i = 1; i < lines.length; i++) {
    const idx = lines[i].indexOf(',');
    if (idx === -1) continue;
    const k = lines[i].slice(0, idx).replace(/^"|"$/g, '').trim();
    const v = lines[i].slice(idx + 1).replace(/^"|"$/g, '').replace(/""/g, '"').trim();
    if (k) out[k] = v;
  }
  return out;
}

export function serializeI18n(flat: Record<string, string>, format: I18nFormat, nestedJson = true): string {
  const sorted = sortFlatKeys(flat);
  if (format === 'json') {
    return JSON.stringify(nestedJson ? unflattenI18nObject(sorted, true) : sorted, null, 2);
  }
  if (format === 'arb') {
    return JSON.stringify({ '@@locale': 'en', ...sorted }, null, 2);
  }
  if (format === 'po') {
    const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
    return Object.entries(sorted)
      .map(([k, v]) => `msgid "${esc(k)}"\nmsgstr "${esc(v)}"`)
      .join('\n\n');
  }
  if (format === 'xliff') {
    const escXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const units = Object.entries(sorted)
      .map(
        ([k, v]) =>
          `    <unit id="${escXml(k)}">\n      <segment>\n        <source>${escXml(v)}</source>\n        <target>${escXml(v)}</target>\n      </segment>\n    </unit>`
      )
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<xliff version="2.0" xmlns="urn:oasis:names:tc:xliff:document:2.0" srcLang="en" trgLang="en">\n  <file id="messages">\n${units}\n  </file>\n</xliff>`;
  }
  if (format === 'strings') {
    const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return Object.entries(sorted)
      .map(([k, v]) => `"${esc(k)}" = "${esc(v)}";`)
      .join('\n');
  }
  // csv
  const escCsv = (s: string) => (s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s);
  return '\uFEFFkey,value\r\n' + Object.entries(sorted).map(([k, v]) => `${escCsv(k)},${escCsv(v)}`).join('\r\n');
}

/**
 * Extracts placeholders across {{var}}, {var}, %s, %1$s, %d, and HTML tags (<b>, </a>, etc.).
 */
export function extractPlaceholders(str: string): string[] {
  const tokens: string[] = [];
  const patterns = [
    /\{\{\s*[a-zA-Z0-9_.-]+\s*\}\}/g, // {{var}}
    /(?<!\{)\{[a-zA-Z0-9_]+(?=,|\})/g, // {var} or ICU {count, ...}
    /%(?:\d+\$)?[sdifux]/g, // %s, %1$s, %d
    /<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+[^>]*)?>/g, // HTML tags
  ];
  for (const re of patterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(str)) !== null) {
      let tok = m[0].trim();
      if (tok.startsWith('{') && !tok.startsWith('{{') && !tok.endsWith('}')) tok += '}';
      tokens.push(tok);
    }
  }
  return tokens.sort();
}

export function auditLocalePair(
  source: Record<string, string>,
  target: Record<string, string>
): LocaleAuditResult {
  const sourceKeys = Object.keys(source);
  const targetKeys = Object.keys(target);
  const missingKeys: string[] = [];
  const untranslatedKeys: string[] = [];
  const placeholderIssues: PlaceholderIssue[] = [];

  for (const k of sourceKeys) {
    const srcVal = source[k] ?? '';
    if (!(k in target) || target[k].trim() === '') {
      missingKeys.push(k);
      continue;
    }
    const tgtVal = target[k];
    if (srcVal.length > 3 && tgtVal.trim() === srcVal.trim()) {
      untranslatedKeys.push(k);
    }

    const srcTokens = extractPlaceholders(srcVal);
    const tgtTokens = extractPlaceholders(tgtVal);
    const srcSet = new Set(srcTokens);
    const tgtSet = new Set(tgtTokens);
    const missingInTarget = Array.from(srcSet).filter((t) => !tgtSet.has(t));
    const extraInTarget = Array.from(tgtSet).filter((t) => !srcSet.has(t));
    if (missingInTarget.length || extraInTarget.length) {
      placeholderIssues.push({ key: k, missingInTarget, extraInTarget });
    }
  }

  const unusedTargetKeys = targetKeys.filter((k) => !(k in source));

  return {
    totalSourceKeys: sourceKeys.length,
    missingKeys,
    untranslatedKeys,
    unusedTargetKeys,
    placeholderIssues,
  };
}

/**
 * Validates ICU MessageFormat balanced braces and plural/select `other {...}` requirements.
 */
export function validateIcuMessage(key: string, message: string): IcuValidationIssue {
  const errors: string[] = [];
  let depth = 0;
  let inEscapedQuote = false;

  for (let i = 0; i < message.length; i++) {
    const ch = message[i];
    if (ch === "'") {
      if (message[i + 1] === "'") {
        i++;
      } else {
        inEscapedQuote = !inEscapedQuote;
      }
      continue;
    }
    if (inEscapedQuote) continue;
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth < 0) {
        errors.push('Unexpected closing brace "}" without matching "{".');
        break;
      }
    }
  }

  if (depth > 0) {
    errors.push(`Unclosed brace: missing ${depth} closing "}" character(s).`);
  }

  const icuPluralMatch = /\{\s*([a-zA-Z0-9_]+)\s*,\s*(plural|selectordinal|select)\s*,([\s\S]+)\}/.exec(message);
  if (icuPluralMatch) {
    const kind = icuPluralMatch[2];
    const body = icuPluralMatch[3];
    if (!/\bother\s*\{/.test(body)) {
      errors.push(`ICU ${kind} expression must include a fallback "other {...}" branch.`);
    }
    if (kind === 'plural' || kind === 'selectordinal') {
      const branchRe = /\b([a-zA-Z]+|=\d+)\s*\{/g;
      const allowed = new Set(['zero', 'one', 'two', 'few', 'many', 'other']);
      let bm: RegExpExecArray | null;
      while ((bm = branchRe.exec(body)) !== null) {
        const kw = bm[1];
        if (!kw.startsWith('=') && !allowed.has(kw)) {
          errors.push(`Invalid ICU plural keyword "${kw}".`);
        }
      }
    }
  }

  return { key, valid: errors.length === 0, errors };
}
