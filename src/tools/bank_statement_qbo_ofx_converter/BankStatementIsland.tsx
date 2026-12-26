import { useState, useEffect } from 'preact/hooks';
import {
  parseBankCsv,
  parseMt940,
  parseCamt053Xml,
  parseOfxQbo,
  deduplicateTransactions,
  reconcileStatement,
  generateQboOrOfx,
  generateQif,
  generateCleanBankCsv,
  type BankTransaction,
} from './logic';

interface Props {
  initialPreset?: string;
  initialMode?: InputMode;
}

type InputMode = 'csv' | 'mt940' | 'camt053' | 'ofx';

const SYNTHETIC_CSV = `Date,Description,Amount,Fee,Memo
04/10/2026,SAMPLE STRIPE PAYOUT,1200.00,35.10,Synthetic Batch 01
04/12/2026,SAMPLE CLOUD HOSTING,(149.50),0,Synthetic Monthly
04/12/2026,SAMPLE CLOUD HOSTING,(149.50),0,Duplicate Row Example
04/15/2026,SAMPLE CLIENT RETAINER,2450.00,0,Synthetic Invoice 104`;

const SYNTHETIC_MT940 = `:20:SYNTHETIC001
:25:0000123456
:61:2604150415D250,75NTRFNONREF
:86:SAMPLE SUPPLIER WIRE
:61:2604160416C1500,00NTRFNONREF
:86:SAMPLE CLIENT INVOICE 104`;

const SYNTHETIC_CAMT = `<Document><BkToCstmrStmt><Stmt>
  <Ntry><Amt Ccy="EUR">420.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><BookgDt><Dt>2026-04-18</Dt></BookgDt><NtryDtls><TxDtls><RmtInf><Ustrd>SAMPLE OFFICE RENT</Ustrd></RmtInf></TxDtls></NtryDtls></Ntry>
  <Ntry><Amt Ccy="EUR">2400.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><BookgDt><Dt>2026-04-19</Dt></BookgDt><NtryDtls><TxDtls><RmtInf><Ustrd>SAMPLE RETAINER</Ustrd></RmtInf></TxDtls></NtryDtls></Ntry>
</Stmt></BkToCstmrStmt></Document>`;

const SYNTHETIC_OFX = `<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>
<STMTTRN><TRNTYPE>CREDIT<DTPOSTED>20260410120000<TRNAMT>1200.00<FITID>20260410-A1B2C3D4<NAME>SAMPLE DEPOSIT<MEMO>Synthetic</STMTTRN>
<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20260412120000<TRNAMT>-149.50<FITID>20260412-E5F60718<NAME>SAMPLE SOFTWARE<MEMO>Synthetic</STMTTRN>
</BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>`;

const PRESET_MODES: Record<string, InputMode> = {
  'csv-to-qbo-quickbooks': 'csv',
  'mt940-to-csv-converter': 'mt940',
  'camt053-xml-to-csv': 'camt053',
  'ofx-qbo-file-viewer': 'ofx',
};

export default function BankStatementIsland({ initialPreset, initialMode }: Props) {
  const startMode: InputMode =
    initialMode || (initialPreset && PRESET_MODES[initialPreset]) || 'csv';
  const [mode, setMode] = useState<InputMode>(startMode);
  const [rawText, setRawText] = useState(
    startMode === 'mt940'
      ? SYNTHETIC_MT940
      : startMode === 'camt053'
        ? SYNTHETIC_CAMT
        : startMode === 'ofx'
          ? SYNTHETIC_OFX
          : SYNTHETIC_CSV
  );
  const [intuBid, setIntuBid] = useState('3000');
  const [acctId, setAcctId] = useState('0000123456');
  const [currency, setCurrency] = useState('USD');
  const [dedupe, setDedupe] = useState(true);
  const [splitFees, setSplitFees] = useState(true);
  const [openingBal, setOpeningBal] = useState(1000);
  const [closingBal, setClosingBal] = useState(4465.4);
  const [copyMsg, setCopyMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_MODES[p]) {
      switchMode(PRESET_MODES[p]);
    }
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      parseBankCsv,
      parseMt940,
      parseCamt053Xml,
      parseOfxQbo,
      generateQboOrOfx,
      reconcileStatement,
    };
  }, [initialPreset]);

  const switchMode = (next: InputMode) => {
    setMode(next);
    setErrorMsg('');
    if (next === 'csv') setRawText(SYNTHETIC_CSV);
    else if (next === 'mt940') setRawText(SYNTHETIC_MT940);
    else if (next === 'camt053') setRawText(SYNTHETIC_CAMT);
    else setRawText(SYNTHETIC_OFX);
  };

  let parsedTxns: BankTransaction[] = [];
  if (mode === 'csv') parsedTxns = parseBankCsv(rawText, splitFees);
  else if (mode === 'mt940') parsedTxns = parseMt940(rawText);
  else if (mode === 'camt053') parsedTxns = parseCamt053Xml(rawText);
  else parsedTxns = parseOfxQbo(rawText);

  const deduped = dedupe ? deduplicateTransactions(parsedTxns) : { unique: parsedTxns, removed: 0 };
  const txns = deduped.unique;
  const recon = reconcileStatement(txns, openingBal, closingBal);

  const handleFileUpload = (e: Event) => {
    const files = (e.target as HTMLInputElement).files;
    if (!files || !files.length) return;
    setErrorMsg('');
    // Support merging multiple uploaded files in memory only (never stored in localStorage)
    Promise.all(Array.from(files).map((f) => f.text()))
      .then((texts) => {
        const joined = texts.join('\n');
        const firstName = files[0].name.toLowerCase();
        if (firstName.endsWith('.sta') || firstName.endsWith('.mt940') || joined.includes(':61:')) {
          setMode('mt940');
        } else if (firstName.endsWith('.xml') || joined.includes('<Ntry>')) {
          setMode('camt053');
        } else if (firstName.endsWith('.ofx') || firstName.endsWith('.qbo') || joined.includes('<STMTTRN>')) {
          setMode('ofx');
        } else {
          setMode('csv');
        }
        setRawText(joined);
      })
      .catch(() => setErrorMsg('Could not read uploaded statement file.'));
  };

  const downloadFile = (content: string, filename: string, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const presetMap: Record<InputMode, string> = {
      csv: 'csv-to-qbo-quickbooks',
      mt940: 'mt940-to-csv-converter',
      camt053: 'camt053-xml-to-csv',
      ofx: 'ofx-qbo-file-viewer',
    };
    const url = `${window.location.origin}/tool/bank_statement_qbo_ofx_converter?preset=${presetMap[mode]}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopyMsg('Share link copied');
      setTimeout(() => setCopyMsg(''), 2200);
    });
  };

  const handleExportAuditPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 760, 360);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('Toolkit Gen - Bank Statement Reconciliation Summary', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Local Browser Processing - Statements Never Leave Device | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`Transactions: ${txns.length} (Duplicates Removed: ${deduped.removed})`, 32, 130);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`Total Credits: +${recon.totalCredits.toFixed(2)} ${currency} | Total Debits: ${recon.totalDebits.toFixed(2)} ${currency}`, 32, 168);
    ctx.fillText(`Net Change: ${recon.netChange.toFixed(2)} ${currency} | Computed Closing: ${recon.computedClosing.toFixed(2)} ${currency}`, 32, 202);
    ctx.fillText(`Reconciliation Status: ${recon.reconciled ? 'BALANCED (0.00 diff)' : `DIFF ${recon.discrepancy.toFixed(2)} ${currency}`}`, 32, 236);

    const a = document.createElement('a');
    a.download = 'bank-reconciliation-summary.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div data-testid="bank-converter-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">Bank Statement Converter (CSV, MT940, CAMT.053 &lt;-&gt; QBO/OFX/QIF)</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            In-Memory Local Processing - No Cloud Uploads, No localStorage Persistence
          </p>
        </div>
        <label class="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold cursor-pointer">
          Upload / Merge Statements
          <input type="file" multiple accept=".csv,.sta,.mt940,.xml,.ofx,.qbo,.txt" onChange={handleFileUpload} class="hidden" />
        </label>
      </div>

      {/* Mode Tabs */}
      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['csv', '1. Bank CSV -> QBO / OFX / QIF'],
            ['mt940', '2. SWIFT MT940 -> CSV / QBO'],
            ['camt053', '3. ISO 20022 CAMT.053 XML'],
            ['ofx', '4. OFX / QBO Inspector'],
          ] as Array<[InputMode, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => switchMode(id)}
            class={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              mode === id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div class="p-5 space-y-5">
        {/* QBO/OFX Settings & Toggles */}
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <label class="block">
            <span class="font-bold text-slate-600">INTU.BID (QuickBooks)</span>
            <input
              type="text"
              value={intuBid}
              onInput={(e) => setIntuBid((e.target as HTMLInputElement).value)}
              class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
            />
          </label>
          <label class="block">
            <span class="font-bold text-slate-600">Synthetic Acct ID</span>
            <input
              type="text"
              value={acctId}
              onInput={(e) => setAcctId((e.target as HTMLInputElement).value)}
              class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
            />
          </label>
          <label class="block">
            <span class="font-bold text-slate-600">Currency</span>
            <input
              type="text"
              value={currency}
              onInput={(e) => setCurrency((e.target as HTMLInputElement).value.toUpperCase().slice(0, 3))}
              class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
            />
          </label>
          <div class="flex flex-col justify-end gap-1.5">
            <label class="flex items-center gap-2">
              <input type="checkbox" checked={dedupe} onChange={(e) => setDedupe((e.target as HTMLInputElement).checked)} />
              <span class="font-semibold">Remove Duplicates</span>
            </label>
            {mode === 'csv' && (
              <label class="flex items-center gap-2">
                <input type="checkbox" checked={splitFees} onChange={(e) => setSplitFees((e.target as HTMLInputElement).checked)} />
                <span class="font-semibold">Split Payout Fees</span>
              </label>
            )}
          </div>
        </div>

        <textarea
          value={rawText}
          onInput={(e) => setRawText((e.target as HTMLTextAreaElement).value)}
          rows={5}
          class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs text-slate-800"
          aria-label="Bank statement input"
        />

        {/* Balance Reconciliation Bar */}
        <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-end">
          <label>
            <span class="font-bold text-slate-600">Opening Balance</span>
            <input
              type="number"
              step="0.01"
              value={openingBal}
              onInput={(e) => setOpeningBal(Number((e.target as HTMLInputElement).value))}
              class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono bg-white"
            />
          </label>
          <label>
            <span class="font-bold text-slate-600">Statement Closing</span>
            <input
              type="number"
              step="0.01"
              value={closingBal}
              onInput={(e) => setClosingBal(Number((e.target as HTMLInputElement).value))}
              class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono bg-white"
            />
          </label>
          <div>
            <div class="font-bold text-slate-500">Computed Closing</div>
            <div class="text-base font-black text-slate-900 font-mono">
              {recon.computedClosing.toFixed(2)} {currency}
            </div>
          </div>
          <div data-testid="bank-recon-status">
            <span
              class={`inline-block px-3 py-1.5 rounded-lg font-bold ${
                recon.reconciled
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {recon.reconciled
                ? 'Reconciled (0.00 diff)'
                : `Diff: ${recon.discrepancy > 0 ? '+' : ''}${recon.discrepancy.toFixed(2)}`}
            </span>
          </div>
        </div>

        {/* Parsed Ledger Preview */}
        <div class="overflow-x-auto rounded-xl border border-slate-200">
          <table class="min-w-full text-left text-xs">
            <thead class="bg-slate-900 text-white">
              <tr>
                <th class="px-3 py-2">Date</th>
                <th class="px-3 py-2">Payee / Description</th>
                <th class="px-3 py-2">Amount</th>
                <th class="px-3 py-2">Deterministic FITID</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              {txns.slice(0, 10).map((t) => (
                <tr key={t.fitid}>
                  <td class="px-3 py-2 font-mono">{t.date}</td>
                  <td class="px-3 py-2 font-semibold text-slate-800">{t.name}</td>
                  <td class={`px-3 py-2 font-mono font-bold ${t.amount >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {t.amount >= 0 ? `+${t.amount.toFixed(2)}` : t.amount.toFixed(2)}
                  </td>
                  <td class="px-3 py-2 font-mono text-slate-500">{t.fitid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Export Downloads */}
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            id="btn-dl-qbo"
            onClick={() =>
              downloadFile(
                generateQboOrOfx(txns, {
                  intuBid,
                  bankId: '000000000',
                  acctId,
                  acctType: 'CHECKING',
                  currency,
                  format: 'QBO',
                }),
                'statement.qbo'
              )
            }
            class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
          >
            Download .QBO (QuickBooks)
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(
                generateQboOrOfx(txns, {
                  intuBid,
                  bankId: '000000000',
                  acctId,
                  acctType: 'CHECKING',
                  currency,
                  format: 'OFX',
                }),
                'statement.ofx'
              )
            }
            class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
          >
            Download .OFX (Xero / Wave)
          </button>
          <button
            type="button"
            onClick={() => downloadFile(generateQif(txns), 'statement.qif')}
            class="px-4 py-2 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-50"
          >
            Download .QIF
          </button>
          <button
            type="button"
            onClick={() => downloadFile(generateCleanBankCsv(txns), 'reconciled-statement.csv', 'text/csv;charset=utf-8')}
            class="px-4 py-2 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-50"
          >
            Download Clean CSV
          </button>
        </div>

        {/* Audit PNG + Share Link */}
        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleExportAuditPng}
            class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
          >
            Export Audit Card (PNG)
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            class="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Copy Shareable Preset Link
          </button>
          {copyMsg && <span class="text-xs font-semibold text-emerald-700">{copyMsg}</span>}
        </div>

        {/* Honest Accounting Verification Note */}
        <div class="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
          <strong>Accounting Verification Note:</strong> Always verify opening/closing balances, signs (credit vs.
          debit), and dates before importing generated QBO/OFX/QIF files into QuickBooks, Xero, or ERP software. No
          statement data is saved to <code>localStorage</code> or sent over the network.
        </div>

        {errorMsg && (
          <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
            {errorMsg}
          </div>
        )}

        {!errorMsg && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need Saved Bank Mappings, Multi-Client Batch Processing, or Team Access?</strong>{' '}
              Request early access for bookkeepers and accounting firms.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20Bank%20Statement%20QBO%20OFX%20Converter"
              class="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shrink-0"
            >
              Request Early Pro Access
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
