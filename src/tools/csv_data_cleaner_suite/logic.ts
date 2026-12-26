export interface CsvCleanOptions {
  removeBlankRows: boolean;
  deduplicate: boolean;
  dedupeColumnIndex: number; // -1 = full row
  normalizeDates: boolean;
  normalizeNumbers: boolean;
  cleanEmailsPhones: boolean;
  trimCells: boolean;
}

export interface CsvCleanResult {
  headers: string[];
  rows: string[][];
  originalRowCount: number;
  blankRowsRemoved: number;
  duplicatesRemoved: number;
  datesNormalized: number;
  numbersNormalized: number;
  contactsCleaned: number;
}

export interface CsvDiffResult {
  added: string[][];
  removed: string[][];
  unchangedCount: number;
}

/**
 * RFC 4180 compliant CSV parser handling quoted commas, escaped double quotes (""),
 * CRLF/LF line endings, UTF-8 BOM stripping, and multiline quoted fields.
 */
export function parseCsvRfc4180(input: string, delimiter = ','): string[][] {
  if (!input) return [];
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (text[i + 1] === '\n') i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

export function serializeCsvRfc4180(rows: string[][], includeUtf8Bom = true): string {
  const escapeCell = (val: string): string => {
    const s = val == null ? '' : String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };
  const body = rows.map((r) => r.map(escapeCell).join(',')).join('\r\n');
  return includeUtf8Bom ? '\uFEFF' + body : body;
}

function tryNormalizeDate(val: string): string | null {
  const s = val.trim();
  // Match MM/DD/YYYY or M/D/YYYY or YYYY/MM/DD
  const mdy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/.exec(s);
  if (mdy) {
    const a = Number(mdy[1]);
    const b = Number(mdy[2]);
    const y = Number(mdy[3]);
    if (a >= 1 && a <= 12 && b >= 1 && b <= 31) {
      return `${y}-${String(a).padStart(2, '0')}-${String(b).padStart(2, '0')}`;
    }
    if (b >= 1 && b <= 12 && a >= 1 && a <= 31) {
      return `${y}-${String(b).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
    }
  }
  const ymd = /^(\d{4})[\/](\d{1,2})[\/](\d{1,2})$/.exec(s);
  if (ymd) {
    return `${ymd[1]}-${String(Number(ymd[2])).padStart(2, '0')}-${String(Number(ymd[3])).padStart(2, '0')}`;
  }
  return null;
}

function tryNormalizeNumber(val: string): string | null {
  const s = val.trim();
  // Currency like "$1,234.50" or "(450.00)"
  if (/^\(?[$€£]\s?[\d,]+(\.\d+)?\)?$/.test(s)) {
    const neg = s.startsWith('(') && s.endsWith(')');
    const clean = s.replace(/[($€£),\s]/g, '');
    return neg ? `-${clean}` : clean;
  }
  // European decimal like "1.234,56"
  if (/^-?\d{1,3}(\.\d{3})+,\d{1,4}$/.test(s)) {
    return s.replace(/\./g, '').replace(',', '.');
  }
  return null;
}

function tryCleanContact(val: string): string | null {
  const s = val.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) {
    const lower = s.toLowerCase();
    return lower !== val ? lower : null;
  }
  // Phone-like string with spaces/dashes/parens and 10-15 digits
  if (/^[+\d(][\d\s().-]{8,}$/.test(s)) {
    const digits = s.replace(/[^\d+]/g, '');
    if (digits.replace('+', '').length >= 10 && digits.replace('+', '').length <= 15 && digits !== s) {
      return digits;
    }
  }
  return null;
}

export function cleanCsvRows(rawRows: string[][], opts: CsvCleanOptions): CsvCleanResult {
  if (!rawRows.length) {
    return {
      headers: [],
      rows: [],
      originalRowCount: 0,
      blankRowsRemoved: 0,
      duplicatesRemoved: 0,
      datesNormalized: 0,
      numbersNormalized: 0,
      contactsCleaned: 0,
    };
  }

  const headers = rawRows[0].map((h) => (opts.trimCells ? h.trim() : h));
  const dataRows = rawRows.slice(1);
  let blankRowsRemoved = 0;
  let duplicatesRemoved = 0;
  let datesNormalized = 0;
  let numbersNormalized = 0;
  let contactsCleaned = 0;

  const seen = new Set<string>();
  const cleaned: string[][] = [];

  for (const r of dataRows) {
    const cells = r.map((c) => (opts.trimCells ? c.trim() : c));
    if (opts.removeBlankRows && cells.every((c) => c.trim() === '')) {
      blankRowsRemoved++;
      continue;
    }

    const normalized = cells.map((cell) => {
      let cur = cell;
      if (opts.normalizeDates) {
        const d = tryNormalizeDate(cur);
        if (d && d !== cur) {
          cur = d;
          datesNormalized++;
        }
      }
      if (opts.normalizeNumbers) {
        const n = tryNormalizeNumber(cur);
        if (n && n !== cur) {
          cur = n;
          numbersNormalized++;
        }
      }
      if (opts.cleanEmailsPhones) {
        const c = tryCleanContact(cur);
        if (c && c !== cur) {
          cur = c;
          contactsCleaned++;
        }
      }
      return cur;
    });

    if (opts.deduplicate) {
      const key =
        opts.dedupeColumnIndex >= 0 && opts.dedupeColumnIndex < normalized.length
          ? normalized[opts.dedupeColumnIndex].toLowerCase()
          : normalized.join('\x1f');
      if (seen.has(key)) {
        duplicatesRemoved++;
        continue;
      }
      seen.add(key);
    }

    cleaned.push(normalized);
  }

  return {
    headers,
    rows: cleaned,
    originalRowCount: dataRows.length,
    blankRowsRemoved,
    duplicatesRemoved,
    datesNormalized,
    numbersNormalized,
    contactsCleaned,
  };
}

/**
 * Asynchronously chunks a parsed CSV into N-row segments with headers preserved,
 * yielding to the event loop between chunks to keep the UI responsive on large files.
 */
export async function splitCsvAsync(
  headers: string[],
  rows: string[][],
  rowsPerChunk: number,
  includeBom = true
): Promise<Array<{ filename: string; rowCount: number; content: string }>> {
  const size = Math.max(1, Math.floor(rowsPerChunk));
  const chunks: Array<{ filename: string; rowCount: number; content: string }> = [];
  for (let start = 0, part = 1; start < rows.length; start += size, part++) {
    const slice = rows.slice(start, start + size);
    const content = serializeCsvRfc4180([headers, ...slice], includeBom);
    chunks.push({
      filename: `split-part-${String(part).padStart(3, '0')}.csv`,
      rowCount: slice.length,
      content,
    });
    // Yield to browser event loop between chunks
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return chunks;
}

export function diffCsvRows(baseRows: string[][], updatedRows: string[][]): CsvDiffResult {
  const baseBody = baseRows.slice(1);
  const updatedBody = updatedRows.slice(1);
  const baseSet = new Set(baseBody.map((r) => r.join('\x1f')));
  const updatedSet = new Set(updatedBody.map((r) => r.join('\x1f')));

  const added: string[][] = [];
  const removed: string[][] = [];
  let unchangedCount = 0;

  for (const r of updatedBody) {
    if (baseSet.has(r.join('\x1f'))) unchangedCount++;
    else added.push(r);
  }
  for (const r of baseBody) {
    if (!updatedSet.has(r.join('\x1f'))) removed.push(r);
  }

  return { added, removed, unchangedCount };
}

function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenObject(v as Record<string, unknown>, key));
    } else if (Array.isArray(v)) {
      out[key] = v.map((item) => (typeof item === 'object' ? JSON.stringify(item) : String(item))).join('; ');
    } else {
      out[key] = v == null ? '' : String(v);
    }
  }
  return out;
}

export function flattenJsonToCsv(jsonInput: string, includeBom = true): { headers: string[]; rows: string[][]; csv: string } {
  const parsed = JSON.parse(jsonInput);
  const list = Array.isArray(parsed) ? parsed : [parsed];
  const flattened = list.map((item) =>
    item && typeof item === 'object' ? flattenObject(item as Record<string, unknown>) : { value: String(item) }
  );
  const headerSet = new Set<string>();
  for (const obj of flattened) {
    for (const k of Object.keys(obj)) headerSet.add(k);
  }
  const headers = Array.from(headerSet);
  const rows = flattened.map((obj) => headers.map((h) => obj[h] ?? ''));
  return { headers, rows, csv: serializeCsvRfc4180([headers, ...rows], includeBom) };
}
