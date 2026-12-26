export interface BankTransaction {
  date: string; // YYYY-MM-DD
  amount: number; // signed (+credit, -debit)
  name: string;
  memo: string;
  fitid: string;
  type: 'CREDIT' | 'DEBIT';
  fee?: number;
}

export interface ReconciliationSummary {
  openingBalance: number;
  closingBalance: number;
  netChange: number;
  computedClosing: number;
  discrepancy: number;
  reconciled: boolean;
  totalCredits: number;
  totalDebits: number;
  count: number;
}

export interface QboExportOptions {
  intuBid: string; // default '3000'
  bankId: string; // default '000000000'
  acctId: string; // default '0000123456'
  acctType: 'CHECKING' | 'SAVINGS' | 'CREDITLINE';
  currency: string; // default 'USD'
  format: 'QBO' | 'OFX';
}

function fnv1aHex(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').toUpperCase();
}

export function makeDeterministicFitId(date: string, amount: number, name: string, occurrence = 0): string {
  const cleanDate = date.replace(/[^0-9]/g, '').slice(0, 8) || '20260101';
  const normalized = `${cleanDate}|${amount.toFixed(2)}|${name.trim().toLowerCase()}|${occurrence}`;
  return `${cleanDate}-${fnv1aHex(normalized)}`;
}

export function normalizeBankDate(raw: string): string {
  const s = (raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  if (/^\d{8}/.test(s)) return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  const mdy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/.exec(s);
  if (mdy) {
    const y = mdy[3].length === 2 ? `20${mdy[3]}` : mdy[3];
    const m = String(Number(mdy[1])).padStart(2, '0');
    const d = String(Number(mdy[2])).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return '2026-01-01';
}

export function parseBankAmount(raw: string): number {
  const s = (raw || '').trim();
  if (!s) return 0;
  const isParenNeg = s.startsWith('(') && s.endsWith(')');
  const isTrailingNeg = s.endsWith('-') || /\bDR\b/i.test(s);
  let cleaned = s.replace(/[($€£),\s]/g, '').replace(/(CR|DR)$/i, '').replace(/-$/, '');
  // Handle European comma decimal if no dot
  if (/^-?\d+,\d{1,2}$/.test(cleaned)) {
    cleaned = cleaned.replace(',', '.');
  }
  let val = Number(cleaned);
  if (!Number.isFinite(val)) return 0;
  if ((isParenNeg || isTrailingNeg) && val > 0) val = -val;
  return Number(val.toFixed(2));
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQ = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function parseBankCsv(csv: string, splitPayoutFees = false): BankTransaction[] {
  const lines = csv
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const dateIdx = Math.max(0, headers.findIndex((h) => /date|posted|time/.test(h)));
  const nameIdx = Math.max(1, headers.findIndex((h) => /desc|name|payee|merchant|narration/.test(h)));
  const amtIdx = headers.findIndex((h) => /amount|net|gross|total|value/.test(h));
  const debitIdx = headers.findIndex((h) => /debit|withdrawal|outflow/.test(h));
  const creditIdx = headers.findIndex((h) => /credit|deposit|inflow/.test(h));
  const feeIdx = headers.findIndex((h) => /fee|commission/.test(h));
  const memoIdx = headers.findIndex((h) => /memo|note|ref/.test(h));

  const seenCount = new Map<string, number>();
  const txns: BankTransaction[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.every((c) => !c)) continue;
    const date = normalizeBankDate(cols[dateIdx] || '');
    const name = (cols[nameIdx] || `Transaction ${i}`).slice(0, 64);
    const memo = memoIdx >= 0 ? cols[memoIdx] || '' : '';

    let amount = 0;
    if (amtIdx >= 0 && cols[amtIdx]) {
      amount = parseBankAmount(cols[amtIdx]);
    } else {
      const cr = creditIdx >= 0 ? Math.abs(parseBankAmount(cols[creditIdx] || '0')) : 0;
      const dr = debitIdx >= 0 ? Math.abs(parseBankAmount(cols[debitIdx] || '0')) : 0;
      amount = Number((cr - dr).toFixed(2));
    }

    const baseKey = `${date}|${amount.toFixed(2)}|${name.toLowerCase()}`;
    const occ = seenCount.get(baseKey) || 0;
    seenCount.set(baseKey, occ + 1);

    txns.push({
      date,
      amount,
      name,
      memo,
      fitid: makeDeterministicFitId(date, amount, name, occ),
      type: amount >= 0 ? 'CREDIT' : 'DEBIT',
    });

    if (splitPayoutFees && feeIdx >= 0 && cols[feeIdx]) {
      const feeVal = -Math.abs(parseBankAmount(cols[feeIdx]));
      if (feeVal !== 0) {
        const feeName = `Processing Fee - ${name}`.slice(0, 64);
        txns.push({
          date,
          amount: feeVal,
          name: feeName,
          memo: 'Auto-split payment processor fee',
          fitid: makeDeterministicFitId(date, feeVal, feeName, occ),
          type: 'DEBIT',
          fee: Math.abs(feeVal),
        });
      }
    }
  }

  return txns;
}

/**
 * Parses SWIFT MT940 bank statements (:61: statement line + :86: information to account owner).
 */
export function parseMt940(raw: string): BankTransaction[] {
  const lines = raw.split(/\r?\n/);
  const txns: BankTransaction[] = [];
  const seen = new Map<string, number>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith(':61:')) continue;
    // Format: :61:YYMMDD[MMDD](C|D|RC|RD)Amount(N|F|S)...
    const m = /^:61:(\d{6})(?:\d{4})?(R?[CD])([\d,]+)[A-Z]/.exec(line);
    if (!m) continue;
    const yy = m[1].slice(0, 2);
    const mm = m[1].slice(2, 4);
    const dd = m[1].slice(4, 6);
    const date = `20${yy}-${mm}-${dd}`;
    const sign = m[2].endsWith('D') ? -1 : 1;
    const mag = Number(m[3].replace(',', '.'));
    const amount = Number((sign * mag).toFixed(2));

    let memo = '';
    if (lines[i + 1] && lines[i + 1].trim().startsWith(':86:')) {
      memo = lines[i + 1].trim().slice(4).trim();
    }
    const name = (memo.split(/[\/?]/)[0] || `MT940 ${m[2]} ${date}`).trim().slice(0, 64);
    const key = `${date}|${amount.toFixed(2)}|${name.toLowerCase()}`;
    const occ = seen.get(key) || 0;
    seen.set(key, occ + 1);

    txns.push({
      date,
      amount,
      name,
      memo,
      fitid: makeDeterministicFitId(date, amount, name, occ),
      type: amount >= 0 ? 'CREDIT' : 'DEBIT',
    });
  }

  return txns;
}

/**
 * Parses ISO 20022 CAMT.053 XML bank statements (<Ntry> entries) via regex/tag extraction
 * so it runs identically in browser and Node unit tests without extra DOM dependencies.
 */
export function parseCamt053Xml(xml: string): BankTransaction[] {
  const txns: BankTransaction[] = [];
  const seen = new Map<string, number>();
  const entryRegex = /<Ntry\b[^>]*>([\s\S]*?)<\/Ntry>/gi;
  let match: RegExpExecArray | null;

  while ((match = entryRegex.exec(xml)) !== null) {
    const block = match[1];
    const amtMatch = /<Amt\b[^>]*>([\d.,]+)<\/Amt>/i.exec(block);
    const cdtDbtMatch = /<CdtDbtInd>([A-Z]+)<\/CdtDbtInd>/i.exec(block);
    const dateMatch = /<BookgDt>[\s\S]*?<Dt>([\d-]+)<\/Dt>/i.exec(block) || /<Dt>([\d-]+)<\/Dt>/i.exec(block);
    const infoMatch =
      /<Ustrd>([\s\S]*?)<\/Ustrd>/i.exec(block) ||
      /<Nm>([\s\S]*?)<\/Nm>/i.exec(block) ||
      /<AddtlNtryInf>([\s\S]*?)<\/AddtlNtryInf>/i.exec(block);

    if (!amtMatch) continue;
    const rawVal = Number(amtMatch[1].replace(',', '.'));
    const isDebit = (cdtDbtMatch?.[1] || '').toUpperCase() === 'DBIT';
    const amount = Number((isDebit ? -Math.abs(rawVal) : Math.abs(rawVal)).toFixed(2));
    const date = normalizeBankDate(dateMatch?.[1] || '2026-01-01');
    const name = (infoMatch?.[1] || 'CAMT.053 Entry').replace(/\s+/g, ' ').trim().slice(0, 64);

    const key = `${date}|${amount.toFixed(2)}|${name.toLowerCase()}`;
    const occ = seen.get(key) || 0;
    seen.set(key, occ + 1);

    txns.push({
      date,
      amount,
      name,
      memo: 'ISO 20022 CAMT.053',
      fitid: makeDeterministicFitId(date, amount, name, occ),
      type: amount >= 0 ? 'CREDIT' : 'DEBIT',
    });
  }

  return txns;
}

/**
 * Parses existing OFX / QBO files (<STMTTRN> blocks) for inspection or CSV export.
 */
export function parseOfxQbo(raw: string): BankTransaction[] {
  const txns: BankTransaction[] = [];
  const blockRegex = /<STMTTRN>([\s\S]*?)<\/STMTTRN>/gi;
  let m: RegExpExecArray | null;
  while ((m = blockRegex.exec(raw)) !== null) {
    const b = m[1];
    const getTag = (tag: string) => {
      const r = new RegExp(`<${tag}>([^<\\r\\n]+)`, 'i').exec(b);
      return r ? r[1].trim() : '';
    };
    const date = normalizeBankDate(getTag('DTPOSTED'));
    const amount = parseBankAmount(getTag('TRNAMT'));
    const name = getTag('NAME') || 'OFX Transaction';
    const memo = getTag('MEMO');
    const fitid = getTag('FITID') || makeDeterministicFitId(date, amount, name, 0);
    txns.push({
      date,
      amount,
      name,
      memo,
      fitid,
      type: amount >= 0 ? 'CREDIT' : 'DEBIT',
    });
  }
  return txns;
}

export function deduplicateTransactions(txns: BankTransaction[]): { unique: BankTransaction[]; removed: number } {
  const seen = new Set<string>();
  const unique: BankTransaction[] = [];
  let removed = 0;
  for (const t of txns) {
    const sig = `${t.date}|${t.amount.toFixed(2)}|${t.name.toLowerCase()}`;
    if (seen.has(sig)) {
      removed++;
      continue;
    }
    seen.add(sig);
    unique.push(t);
  }
  return { unique, removed };
}

export function reconcileStatement(
  txns: BankTransaction[],
  openingBalance: number,
  closingBalance: number
): ReconciliationSummary {
  let totalCredits = 0;
  let totalDebits = 0;
  for (const t of txns) {
    if (t.amount >= 0) totalCredits += t.amount;
    else totalDebits += t.amount;
  }
  const netChange = Number((totalCredits + totalDebits).toFixed(2));
  const computedClosing = Number((openingBalance + netChange).toFixed(2));
  const discrepancy = Number((computedClosing - closingBalance).toFixed(2));
  return {
    openingBalance: Number(openingBalance.toFixed(2)),
    closingBalance: Number(closingBalance.toFixed(2)),
    netChange,
    computedClosing,
    discrepancy,
    reconciled: Math.abs(discrepancy) < 0.005,
    totalCredits: Number(totalCredits.toFixed(2)),
    totalDebits: Number(totalDebits.toFixed(2)),
    count: txns.length,
  };
}

function escapeOfxText(s: string): string {
  return (s || '').replace(/[<>&]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 32);
}

export function generateQboOrOfx(txns: BankTransaction[], opts: QboExportOptions): string {
  const bid = (opts.intuBid || '3000').replace(/[^\d]/g, '') || '3000';
  const cur = (opts.currency || 'USD').toUpperCase().slice(0, 3);
  const dates = txns.map((t) => t.date.replace(/-/g, '')).sort();
  const dtStart = dates[0] || '20260101';
  const dtEnd = dates[dates.length - 1] || '20260131';
  const ledgerBal = txns.reduce((acc, t) => acc + t.amount, 0).toFixed(2);

  const items = txns
    .map(
      (t) => `<STMTTRN>
<TRNTYPE>${t.type}
<DTPOSTED>${t.date.replace(/-/g, '')}120000
<TRNAMT>${t.amount.toFixed(2)}
<FITID>${t.fitid}
<NAME>${escapeOfxText(t.name)}
${t.memo ? `<MEMO>${escapeOfxText(t.memo)}` : ''}
</STMTTRN>`
    )
    .join('\n');

  const intuLine = opts.format === 'QBO' ? `<INTU.BID>${bid}\n` : '';

  return `OFXHEADER:100
DATA:OFXSGML
VERSION:102
SECURITY:NONE
ENCODING:USASCII
CHARSET:1252
COMPRESSION:NONE
OLDFILEUID:NONE
NEWFILEUID:NONE

<OFX>
<SIGNONMSGSRSV1>
<SONRS>
<STATUS>
<CODE>0
<SEVERITY>INFO
</STATUS>
<DTSERVER>${dtEnd}120000
<LANGUAGE>ENG
${intuLine}</SONRS>
</SIGNONMSGSRSV1>
<BANKMSGSRSV1>
<STMTTRNRS>
<TRNUID>1001
<STATUS>
<CODE>0
<SEVERITY>INFO
</STATUS>
<STMTRS>
<CURDEF>${cur}
<BANKACCTFROM>
<BANKID>${opts.bankId || '000000000'}
<ACCTID>${opts.acctId || '0000123456'}
<ACCTTYPE>${opts.acctType || 'CHECKING'}
</BANKACCTFROM>
<BANKTRANLIST>
<DTSTART>${dtStart}
<DTEND>${dtEnd}
${items}
</BANKTRANLIST>
<LEDGERBAL>
<BALAMT>${ledgerBal}
<DTASOF>${dtEnd}
</LEDGERBAL>
</STMTRS>
</STMTTRNRS>
</BANKMSGSRSV1>
</OFX>`;
}

export function generateQif(txns: BankTransaction[]): string {
  const body = txns
    .map((t) => {
      const [y, m, d] = t.date.split('-');
      return `D${m}/${d}/${y}\nT${t.amount.toFixed(2)}\nP${t.name}\n${t.memo ? `M${t.memo}\n` : ''}^`;
    })
    .join('\n');
  return `!Type:Bank\n${body}\n`;
}

export function generateCleanBankCsv(txns: BankTransaction[]): string {
  const esc = (s: string) => (s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s);
  const rows = [
    'Date,Type,Amount,Name,Memo,FITID',
    ...txns.map((t) => [t.date, t.type, t.amount.toFixed(2), esc(t.name), esc(t.memo), t.fitid].join(',')),
  ];
  return '\uFEFF' + rows.join('\r\n');
}
