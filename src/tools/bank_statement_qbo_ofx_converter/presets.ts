import type { PresetConfig } from '../../lib/presets';

function makeTable(ariaLabel: string, heading: string, intro: string, headers: string[], rows: string[][]): string {
  const ths = headers.map((h) => `<th class="px-5 py-3">${h}</th>`).join('');
  const trs = rows
    .map(
      (r) =>
        `<tr>${r
          .map((cell, i) => `<td class="px-5 py-3 ${i === 0 ? 'font-semibold text-slate-900' : ''}">${cell}</td>`)
          .join('')}</tr>`
    )
    .join('\n');
  return `<section class="space-y-4">
  <h2>${heading}</h2>
  <p>${intro}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${ariaLabel}">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>${ths}</tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white text-slate-700">${trs}</tbody>
    </table>
  </div>
</section>`;
}

export const BANK_CONVERTER_PRESETS: PresetConfig[] = [
  {
    toolId: 'bank_statement_qbo_ofx_converter',
    preset: 'csv-to-qbo-quickbooks',
    label: 'CSV -> QBO',
    name: 'CSV to QBO Converter for QuickBooks',
    title: 'CSV to QBO Converter for QuickBooks | Toolkit Gen',
    description:
      'Convert bank CSV exports to valid QuickBooks Web Connect (.QBO) files with editable INTU.BID and unique deterministic FITIDs locally.',
    quickAnswer:
      'QuickBooks Web Connect (.QBO) requires an OFX 102 header, a valid INTU.BID institution code (such as 3000), and unique FITID identifiers per transaction to prevent duplicate imports. This converter builds valid QBO files strictly in local browser memory without uploading bank statements.',
    queryParams: { preset: 'csv-to-qbo-quickbooks', mode: 'csv' },
    howTo: [
      { name: 'Drop or paste your bank CSV', text: 'Load your CSV statement; credit/debit columns and accounting parentheses normalize automatically.' },
      { name: 'Set INTU.BID and verify balances', text: 'Keep default INTU.BID 3000 or enter your bank code, then check the opening/closing reconciliation bar.' },
      { name: 'Download .QBO locally', text: 'Click Download .QBO and import via QuickBooks Banking -> File Upload.' },
    ],
    faq: [
      {
        q: 'Why does QuickBooks reject some QBO files?',
        a: 'Common causes are missing or unsupported INTU.BID values, duplicate FITID strings across rows, or malformed YYYYMMDD dates.',
      },
    ],
    articleHtml: makeTable(
      'QuickBooks QBO vs OFX vs QIF comparison table',
      'QBO vs. OFX vs. QIF Accounting Import Formats',
      'Choose the export format accepted by your target bookkeeping software.',
      ['Format', 'Key Header / Identifier', 'Supported Accounting Apps'],
      [
        ['.QBO (Web Connect)', 'OFXHEADER:100 + <INTU.BID> + <FITID>', 'QuickBooks Desktop & QuickBooks Online'],
        ['.OFX (Open Financial Exchange)', 'OFXHEADER:100 + <FITID>', 'Xero, Wave, Sage, GnuCash'],
        ['.QIF (Quicken Interchange)', '!Type:Bank with D/T/P/M fields', 'Quicken, legacy bookkeeping imports'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'bank_statement_qbo_ofx_converter',
    preset: 'mt940-to-csv-converter',
    label: 'MT940 -> CSV',
    name: 'SWIFT MT940 to Clean CSV & QBO Converter',
    title: 'SWIFT MT940 to CSV & QBO Converter | Toolkit Gen',
    description:
      'Parse European SWIFT MT940 (.sta/.mt940) bank statements (:61: and :86: tags) into Excel-ready CSV, OFX, or QBO locally.',
    quickAnswer:
      'SWIFT MT940 bank statements store transaction dates, debit/credit flags, and amounts inside :61: lines with counterparty details in :86: lines. Upload your .sta or .mt940 file here to parse every transaction into clean UTF-8 CSV or QBO locally without uploading financial records.',
    queryParams: { preset: 'mt940-to-csv-converter', mode: 'mt940' },
    howTo: [
      { name: 'Upload your .sta or .mt940 file', text: 'Drop one or more MT940 statement files; all parsing runs strictly in browser memory.' },
      { name: 'Review parsed :61: and :86: rows', text: 'Verify signed debit/credit amounts and reconciliation totals in the preview table.' },
      { name: 'Download Clean CSV or QBO', text: 'Export a UTF-8 BOM CSV for Excel or a QBO/OFX file for accounting software.' },
    ],
    faq: [
      {
        q: 'How are MT940 debit and credit indicators parsed?',
        a: 'D and RD markers on :61: lines are converted to negative amounts, while C and RC markers are converted to positive amounts.',
      },
    ],
    articleHtml: makeTable(
      'SWIFT MT940 tag structure reference table',
      'SWIFT MT940 Statement Tag Reference',
      'Core MT940 tags parsed when converting European corporate bank statements to CSV or OFX.',
      ['MT940 Tag', 'Meaning', 'Parsed Output Field'],
      [
        [':61:', 'Statement line (YYMMDD, C/D, amount)', 'ISO Date (YYYY-MM-DD) & signed Amount'],
        [':86:', 'Information to account owner', 'Payee Name & Memo narrative'],
        [':60F: / :62F:', 'Opening & Closing booked balance', 'Cross-check in Reconciliation Bar'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'bank_statement_qbo_ofx_converter',
    preset: 'camt053-xml-to-csv',
    label: 'CAMT.053 XML',
    name: 'ISO 20022 CAMT.053 XML to CSV Converter',
    title: 'ISO 20022 CAMT.053 XML to CSV | Toolkit Gen',
    description:
      'Convert ISO 20022 CAMT.053 XML bank statements into clean Excel CSV, OFX, or QBO files locally in your browser.',
    quickAnswer:
      'ISO 20022 CAMT.053 XML is the modern SEPA and international corporate bank statement standard replacing MT940. Drop your CAMT.053 XML file here to extract every Ntry booking date, Amt, CdtDbtInd sign, and remittance description into clean CSV or QBO locally.',
    queryParams: { preset: 'camt053-xml-to-csv', mode: 'camt053' },
    howTo: [
      { name: 'Drop your CAMT.053 .xml file', text: 'Load one or multiple CAMT.053 XML exports strictly in local browser memory.' },
      { name: 'Check DBIT/CRDT sign mapping', text: 'Confirm DBIT entries appear negative and CRDT entries appear positive in the preview.' },
      { name: 'Export CSV, OFX, or QBO', text: 'Download an Excel-ready CSV or accounting-ready OFX/QBO file.' },
    ],
    faq: [
      {
        q: 'Does CAMT.053 parsing send my XML statement to a server?',
        a: 'No. XML extraction runs locally in browser memory with zero network requests and zero localStorage persistence.',
      },
    ],
    articleHtml: makeTable(
      'ISO 20022 CAMT.053 XML element mapping table',
      'ISO 20022 CAMT.053 XML Element Mapping',
      'How standard CAMT.053 XML nodes map to normalized ledger columns.',
      ['CAMT.053 XML Path', 'Description', 'Normalized Field'],
      [
        ['<Ntry><Amt>', 'Transaction monetary value', 'Numeric magnitude'],
        ['<Ntry><CdtDbtInd>', 'CRDT (credit) or DBIT (debit)', 'Positive (+) or Negative (-) sign'],
        ['<BookgDt><Dt>', 'Official bank booking date', 'ISO Date (YYYY-MM-DD)'],
        ['<RmtInf><Ustrd>', 'Unstructured remittance text', 'Payee / Description'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'bank_statement_qbo_ofx_converter',
    preset: 'ofx-qbo-file-viewer',
    label: 'OFX/QBO Viewer',
    name: 'OFX & QBO Bank File Viewer & Inspector',
    title: 'OFX & QBO File Viewer & Inspector | Toolkit Gen',
    description:
      'Inspect .OFX and .QBO bank statement files locally, check FITID uniqueness, verify balances, and export to clean CSV.',
    quickAnswer:
      'Before uploading a bank-downloaded .OFX or .QBO file into QuickBooks or Xero, inspect its STMTTRN entries locally here. View dates, signed TRNAMT amounts, FITID identifiers, and balance totals without uploading sensitive financial statements.',
    queryParams: { preset: 'ofx-qbo-file-viewer', mode: 'ofx' },
    howTo: [
      { name: 'Upload your .ofx or .qbo file', text: 'Select the file to inspect all STMTTRN records immediately in browser memory.' },
      { name: 'Audit FITIDs and duplicates', text: 'Check the duplicate counter and opening/closing reconciliation status.' },
      { name: 'Export clean CSV or re-packed QBO', text: 'Download a spreadsheet CSV or clean deduplicated QBO/OFX output.' },
    ],
    faq: [
      {
        q: 'What is a FITID in an OFX or QBO file?',
        a: 'FITID (Financial Institution Transaction ID) uniquely identifies each transaction so QuickBooks and Xero skip rows you already imported.',
      },
    ],
    articleHtml: makeTable(
      'OFX and QBO SGML tag diagnostic reference table',
      'OFX / QBO Transaction Tag Diagnostic Reference',
      'Key tags inspected inside every STMTTRN block.',
      ['OFX / QBO Tag', 'Purpose', 'Common Import Pitfall'],
      [
        ['<DTPOSTED>', 'Transaction posted timestamp', 'Wrong timezone or non-YYYYMMDD format'],
        ['<TRNAMT>', 'Signed transaction amount', 'Inverted signs on credit card statements'],
        ['<FITID>', 'Unique transaction identifier', 'Duplicate FITIDs cause silent row skips'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
