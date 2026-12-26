export interface InvisibleCharFinding {
  codePoint: string;
  name: string;
  count: number;
}

export interface JsonRepairResult {
  valid: boolean;
  repaired: string;
  fixes: string[];
  error?: string;
}

export interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
}

const INVISIBLE_MAP: Array<{ char: string; codePoint: string; name: string }> = [
  { char: '\u200B', codePoint: 'U+200B', name: 'Zero-Width Space (ZWSP)' },
  { char: '\u200C', codePoint: 'U+200C', name: 'Zero-Width Non-Joiner (ZWNJ)' },
  { char: '\u200D', codePoint: 'U+200D', name: 'Zero-Width Joiner (ZWJ)' },
  { char: '\uFEFF', codePoint: 'U+FEFF', name: 'Byte Order Mark / ZWNBSP' },
  { char: '\u00A0', codePoint: 'U+00A0', name: 'Non-Breaking Space (NBSP)' },
  { char: '\u2060', codePoint: 'U+2060', name: 'Word Joiner' },
  { char: '\u00AD', codePoint: 'U+00AD', name: 'Soft Hyphen' },
];

export function detectInvisibleChars(input: string): { total: number; findings: InvisibleCharFinding[] } {
  const findings: InvisibleCharFinding[] = [];
  let total = 0;
  for (const item of INVISIBLE_MAP) {
    let count = 0;
    for (let i = 0; i < input.length; i++) {
      if (input[i] === item.char) count++;
    }
    if (count > 0) {
      findings.push({ codePoint: item.codePoint, name: item.name, count });
      total += count;
    }
  }
  return { total, findings };
}

export function stripInvisibleChars(input: string): string {
  return (input || '')
    .replace(/[\u200B\u200C\u200D\uFEFF\u2060\u00AD]/g, '')
    .replace(/\u00A0/g, ' ');
}

export function normalizeSmartPunctuation(input: string): { text: string; replacements: number } {
  let replacements = 0;
  const countAndReplace = (s: string, re: RegExp, rep: string) =>
    s.replace(re, () => {
      replacements++;
      return rep;
    });
  let out = input || '';
  out = countAndReplace(out, /[\u201C\u201D]/g, '"');
  out = countAndReplace(out, /[\u2018\u2019]/g, "'");
  out = countAndReplace(out, /\s*\u2014\s*/g, ' - ');
  out = countAndReplace(out, /\u2013/g, '-');
  out = countAndReplace(out, /\u2026/g, '...');
  return { text: out, replacements };
}

export function formatAiToCleanDocs(raw: string): { plainText: string; safeHtml: string } {
  const stripped = stripInvisibleChars(raw || '');
  const lines = stripped.split(/\r?\n/);
  const plainLines: string[] = [];
  const htmlBlocks: string[] = [];

  const escHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      plainLines.push('');
      continue;
    }
    // Strip markdown heading hashes, bold/italic markers, inline backticks
    const hMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (hMatch) {
      const clean = hMatch[2].replace(/\*\*|__|`/g, '').trim();
      plainLines.push(clean);
      const level = Math.min(3, hMatch[1].length + 1);
      htmlBlocks.push(`<h${level}>${escHtml(clean)}</h${level}>`);
      continue;
    }
    const bulletMatch = /^[-*+]\s+(.+)$/.exec(trimmed);
    if (bulletMatch) {
      const clean = bulletMatch[1].replace(/\*\*|__|`/g, '').trim();
      plainLines.push(`- ${clean}`);
      htmlBlocks.push(`<p>- ${escHtml(clean)}</p>`);
      continue;
    }
    const clean = trimmed
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/`([^`]+)`/g, '$1');
    plainLines.push(clean);
    htmlBlocks.push(`<p>${escHtml(clean)}</p>`);
  }

  return {
    plainText: plainLines.join('\n').replace(/\n{3,}/g, '\n\n').trim(),
    safeHtml: htmlBlocks.join('\n'),
  };
}

/**
 * String-aware LLM JSON repairer:
 * - Strips markdown code fences
 * - Preserves double-quoted strings intact (escaping raw newlines inside them without touching apostrophes or colons)
 * - Converts single-quoted keys/values to valid double-quoted strings
 * - Quotes unquoted object keys outside strings
 * - Removes trailing commas before } or ] outside strings
 */
export function repairLlmJson(raw: string): JsonRepairResult {
  const fixes: string[] = [];
  let src = stripInvisibleChars(raw || '').trim();

  // Strip ```json ... ``` fences
  const fenceMatch = /^```(?:json|jsonc)?\s*\r?\n?([\s\S]*?)\r?\n?```$/i.exec(src);
  if (fenceMatch) {
    src = fenceMatch[1].trim();
    fixes.push('Stripped markdown code fence.');
  }

  // Pass 1: Tokenize string literals vs non-string code safely
  let out = '';
  let i = 0;
  let fixedSingleQuotes = false;
  let fixedNewlines = false;
  let fixedUnquotedKeys = false;

  while (i < src.length) {
    const ch = src[i];

    // Double-quoted string: preserve contents faithfully, only escape literal newlines/tabs
    if (ch === '"') {
      out += '"';
      i++;
      while (i < src.length) {
        const c = src[i];
        if (c === '\\' && i + 1 < src.length) {
          out += c + src[i + 1];
          i += 2;
        } else if (c === '"') {
          out += '"';
          i++;
          break;
        } else if (c === '\n') {
          out += '\\n';
          fixedNewlines = true;
          i++;
        } else if (c === '\r') {
          i++;
        } else {
          out += c;
          i++;
        }
      }
      continue;
    }

    // Single-quoted string -> double-quoted string
    if (ch === "'") {
      fixedSingleQuotes = true;
      out += '"';
      i++;
      while (i < src.length) {
        const c = src[i];
        if (c === '\\' && i + 1 < src.length) {
          const next = src[i + 1];
          out += next === "'" ? "'" : '\\' + next;
          i += 2;
        } else if (c === "'") {
          out += '"';
          i++;
          break;
        } else if (c === '"') {
          out += '\\"';
          i++;
        } else if (c === '\n') {
          out += '\\n';
          fixedNewlines = true;
          i++;
        } else if (c === '\r') {
          i++;
        } else {
          out += c;
          i++;
        }
      }
      continue;
    }

    // Unquoted object key identifier immediately followed by optional whitespace + ':'
    if (/[a-zA-Z_$]/.test(ch)) {
      let j = i;
      while (j < src.length && /[a-zA-Z0-9_$-]/.test(src[j])) j++;
      const ident = src.slice(i, j);
      let k = j;
      while (k < src.length && (src[k] === ' ' || src[k] === '\t')) k++;
      if (src[k] === ':') {
        out += `"${ident}"`;
        fixedUnquotedKeys = true;
        i = j;
        continue;
      }
      // Keep literals true/false/null as-is
      out += ident;
      i = j;
      continue;
    }

    out += ch;
    i++;
  }

  // Pass 2: Strip trailing commas before } or ] (strictly outside strings)
  let noTrailing = '';
  let inStr = false;
  let fixedTrailing = false;
  for (let p = 0; p < out.length; p++) {
    const c = out[p];
    if (inStr) {
      noTrailing += c;
      if (c === '\\' && p + 1 < out.length) {
        noTrailing += out[++p];
      } else if (c === '"') {
        inStr = false;
      }
      continue;
    }
    if (c === '"') {
      inStr = true;
      noTrailing += c;
      continue;
    }
    if (c === ',') {
      let q = p + 1;
      while (q < out.length && /\s/.test(out[q])) q++;
      if (out[q] === '}' || out[q] === ']') {
        fixedTrailing = true;
        continue;
      }
    }
    noTrailing += c;
  }

  if (fixedSingleQuotes) fixes.push('Converted single-quoted strings to double quotes.');
  if (fixedUnquotedKeys) fixes.push('Quoted unquoted object keys.');
  if (fixedNewlines) fixes.push('Escaped literal newlines inside string values.');
  if (fixedTrailing) fixes.push('Removed trailing commas before } or ].');

  try {
    const parsed = JSON.parse(noTrailing);
    return { valid: true, repaired: JSON.stringify(parsed, null, 2), fixes };
  } catch (e: any) {
    return {
      valid: false,
      repaired: noTrailing,
      fixes,
      error: e?.message || 'Could not repair JSON syntax.',
    };
  }
}

export function diffPromptLines(baseText: string, updatedText: string): DiffLine[] {
  const a = (baseText || '').split(/\r?\n/);
  const b = (updatedText || '').split(/\r?\n/);
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      out.push({ type: 'same', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'removed', text: a[i++] });
    } else {
      out.push({ type: 'added', text: b[j++] });
    }
  }
  while (i < m) out.push({ type: 'removed', text: a[i++] });
  while (j < n) out.push({ type: 'added', text: b[j++] });
  return out;
}
