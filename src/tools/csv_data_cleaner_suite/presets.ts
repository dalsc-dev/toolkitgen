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

export const CSV_CLEANER_PRESETS: PresetConfig[] = [
  {
    toolId: 'csv_data_cleaner_suite',
    preset: 'csv-utf8-bom-excel-fixer',
    label: 'Excel UTF-8 BOM',
    name: 'CSV UTF-8 & Excel BOM Encoding Fixer',
    title: 'CSV UTF-8 & Excel BOM Encoding Fixer | Toolkit Gen',
    description:
      'Fix garbled accents and special characters in Excel CSV imports by prepending a UTF-8 BOM (EF BB BF) locally in your browser.',
    quickAnswer:
      'Microsoft Excel defaults to legacy Windows-1252 when opening UTF-8 CSV files without a Byte Order Mark, turning accented letters into mojibake. Prepending a UTF-8 BOM (U+FEFF) signals Excel to decode UTF-8 cleanly while keeping all data 100% local in your browser.',
    queryParams: { preset: 'csv-utf8-bom-excel-fixer', tab: 'clean' },
    howTo: [
      { name: 'Drop or paste your CSV', text: 'Load your UTF-8 CSV containing accents, umlauts, or currency symbols locally.' },
      { name: 'Keep Excel UTF-8 BOM enabled', text: 'Verify the UTF-8 BOM checkbox is ticked so U+FEFF is prepended on export.' },
      { name: 'Download Excel-ready CSV', text: 'Click Download Clean CSV and double-click the file in Excel to confirm clean characters.' },
    ],
    faq: [
      {
        q: 'Why does Excel break UTF-8 characters in CSV files?',
        a: 'Desktop Excel assumes ANSI/Windows-1252 encoding unless the file starts with the 3-byte UTF-8 BOM sequence (0xEF 0xBB 0xBF).',
      },
    ],
    articleHtml: makeTable(
      'CSV encoding and BOM compatibility table',
      'CSV Encoding & Excel BOM Compatibility Reference',
      'Different spreadsheet and database tools handle UTF-8 Byte Order Marks differently. Use this table to choose the right export option.',
      ['Target Application', 'UTF-8 Without BOM', 'UTF-8 With BOM (U+FEFF)'],
      [
        ['Microsoft Excel (Windows / macOS)', 'Often garbles accents (mojibake)', 'Opens UTF-8 accents cleanly'],
        ['Google Sheets / Apple Numbers', 'Opens cleanly', 'Opens cleanly'],
        ['PostgreSQL COPY / Python pandas', 'Preferred default', 'Use utf-8-sig to strip BOM'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'csv_data_cleaner_suite',
    preset: 'large-csv-splitter-online',
    label: 'CSV Splitter',
    name: 'Large CSV File Splitter (Header-Preserving)',
    title: 'Large CSV File Splitter Online | Toolkit Gen',
    description:
      'Split large CSV files into smaller header-preserving chunks asynchronously in your browser for CRM, Shopify, and HubSpot imports.',
    quickAnswer:
      'Many SaaS importers enforce 5,000-row or 50,000-row CSV upload caps. This browser splitter parses RFC 4180 quoted multiline records accurately and chunks your dataset asynchronously while repeating the header row on every output part without uploading your file.',
    queryParams: { preset: 'large-csv-splitter-online', tab: 'split' },
    howTo: [
      { name: 'Upload your large CSV locally', text: 'Select your CSV file; all parsing runs strictly in local browser memory.' },
      { name: 'Choose rows per split file', text: 'Enter a target row count (e.g., 5,000 for CRM imports or 10,000 for ecommerce feeds).' },
      { name: 'Split and download parts', text: 'Click Split Async to generate header-preserving numbered CSV parts without freezing the tab.' },
    ],
    faq: [
      {
        q: 'Does splitting break rows that contain line breaks inside quotes?',
        a: 'No. The RFC 4180 state-machine parser keeps multiline quoted cells intact before counting rows per chunk.',
      },
    ],
    articleHtml: makeTable(
      'Common SaaS CSV import size limits table',
      'Common SaaS & CRM CSV Import Row Limits',
      'Match your split chunk size to the import ceiling of your destination platform.',
      ['Platform / Workflow', 'Typical CSV Limit', 'Recommended Chunk Size'],
      [
        ['HubSpot / Salesforce Data Loader', '50,000 - 100,000 rows', '25,000 rows'],
        ['Shopify Product CSV Import', '15 MB per file', '5,000 rows'],
        ['Mailchimp / Klaviyo Audience Upload', '10,000 - 50,000 rows', '10,000 rows'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'csv_data_cleaner_suite',
    preset: 'csv-deduplicator-cleaner',
    label: 'Deduplicator',
    name: 'CSV Deduplicator & Blank-Row Remover',
    title: 'CSV Deduplicator & Blank-Row Cleaner | Toolkit Gen',
    description:
      'Remove duplicate rows by entire row or key column (email/SKU), strip blank lines, and normalize dates and currency locally.',
    quickAnswer:
      'Duplicate CRM contacts and trailing empty rows cause failed imports and inflated reporting. Drop your CSV here to strip blank rows, deduplicate by exact row or a chosen key column like Email or SKU, and normalize dates and phone numbers locally.',
    queryParams: { preset: 'csv-deduplicator-cleaner', tab: 'clean' },
    howTo: [
      { name: 'Load your CSV dataset', text: 'Paste or upload your CSV; the preview table updates immediately.' },
      { name: 'Select a deduplication key', text: 'Choose Entire Row or a specific column such as Contact Email or SKU.' },
      { name: 'Review counts and export', text: 'Check how many blank and duplicate rows were removed, then download the clean CSV.' },
    ],
    faq: [
      {
        q: 'Is email deduplication case-insensitive?',
        a: 'Yes. Column-key deduplication normalizes case and trims leading/trailing whitespace before matching duplicates.',
      },
    ],
    articleHtml: makeTable(
      'CSV hygiene normalization rules table',
      'Automated CSV Hygiene & Normalization Rules',
      'Every cleaning toggle operates deterministically in browser memory so you can audit exact row deltas.',
      ['Cleaning Rule', 'Before Example', 'After Clean Output'],
      [
        ['ISO Date Normalizer', '04/15/2026 or 2026/5/9', '2026-04-15 / 2026-05-09'],
        ['Currency & EU Number Fix', '$1,250.50 or 1.234,56', '1250.50 / 1234.56'],
        ['Email & Phone Cleaner', 'ALICE@ACME.TEST / (555) 123-4567', 'alice@acme.test / 5551234567'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'csv_data_cleaner_suite',
    preset: 'nested-json-to-csv-converter',
    label: 'JSON -> CSV',
    name: 'Nested JSON to Flat CSV Converter',
    title: 'Nested JSON to Flat CSV Converter | Toolkit Gen',
    description:
      'Flatten nested JSON API arrays and objects using dot notation into RFC 4180 Excel-ready CSV files locally in your browser.',
    quickAnswer:
      'REST and webhook APIs return nested JSON objects that spreadsheets cannot open cleanly. Paste or drop a JSON array here to flatten nested keys with dot notation (e.g., customer.name) and join arrays into an RFC 4180 CSV with optional UTF-8 BOM.',
    queryParams: { preset: 'nested-json-to-csv-converter', tab: 'json' },
    howTo: [
      { name: 'Paste or upload a JSON array', text: 'Drop a .json export or paste an API response directly into the JSON tab.' },
      { name: 'Inspect flattened dot-notation headers', text: 'Nested objects automatically expand into columns like customer.name and customer.country.' },
      { name: 'Download RFC 4180 CSV', text: 'Export a properly escaped CSV file ready for Excel, Google Sheets, or DuckDB.' },
    ],
    faq: [
      {
        q: 'How are nested arrays inside JSON objects handled?',
        a: 'Primitive array items are joined with semicolons, while nested objects inside arrays are safely JSON-stringified inside quoted CSV cells.',
      },
    ],
    articleHtml: makeTable(
      'JSON flattening mapping reference table',
      'Nested JSON to CSV Flattening Rules',
      'Standard dot-notation mapping preserves structure while keeping every record in a single spreadsheet row.',
      ['JSON Structure', 'Flattened CSV Column', 'Cell Output'],
      [
        ['{ "customer": { "name": "Acme" } }', 'customer.name', 'Acme'],
        ['{ "tags": ["b2b", "eu"] }', 'tags', 'b2b; eu'],
        ['{ "note": "a, b" }', 'note', '"a, b" (RFC 4180 quoted)'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
