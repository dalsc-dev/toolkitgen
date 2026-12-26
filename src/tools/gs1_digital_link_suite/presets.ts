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

export const GS1_SUITE_PRESETS: PresetConfig[] = [
  {
    toolId: 'gs1_digital_link_suite',
    preset: 'gs1-digital-link-qr-generator',
    label: 'Digital Link QR',
    name: 'GS1 Digital Link QR Code Generator (SVG)',
    title: 'GS1 Digital Link QR Generator (SVG) | Toolkit Gen',
    description:
      'Generate Sunrise 2027 GS1 Digital Link URIs (/01/{GTIN}) and vector SVG QR codes with 4X quiet zones locally in your browser.',
    quickAnswer:
      'GS1 Sunrise 2027 transitions retail POS scanners from 1D UPC/EAN barcodes to 2D QR codes encoding GS1 Digital Link URIs (https://domain/01/{GTIN-14}). Generate compliant URIs, calculate print quiet zones, and download crisp vector SVG QR codes locally without uploading product SKUs.',
    queryParams: { preset: 'gs1-digital-link-qr-generator', tab: 'builder' },
    howTo: [
      { name: 'Enter your resolver domain and GTIN', text: 'Input your brand domain (or id.gs1.org) and any GTIN-8, UPC-A, EAN-13, or GTIN-14.' },
      { name: 'Add optional AI qualifiers', text: 'Include Batch/Lot (AI 10), Serial (AI 21), or Expiry (AI 17 YYMMDD) as needed.' },
      { name: 'Verify print size and download SVG', text: 'Set your X-dimension in mm to confirm quiet-zone width and download a crisp vector SVG.' },
    ],
    faq: [
      {
        q: 'What quiet zone is required around a GS1 Digital Link QR code?',
        a: 'ISO/IEC 18004 and GS1 General Specifications mandate a blank quiet zone of at least 4 modules (4X) on all four sides of the QR symbol.',
      },
    ],
    articleHtml: makeTable(
      'GS1 Digital Link URI path and query syntax table',
      'GS1 Digital Link URI Path & Query Syntax Reference',
      'Primary identification keys appear in the URI path, while date and measurement attributes appear in the query string.',
      ['GS1 AI', 'Attribute Name', 'Placement in URI', 'Format Example'],
      [
        ['(01)', 'GTIN-14 Product ID', 'Primary Path Key', '/01/09506000134352'],
        ['(10)', 'Batch / Lot Number', 'Path Qualifier', '/10/LOT2026A'],
        ['(21)', 'Serial Number', 'Path Qualifier', '/21/SN0042'],
        ['(17)', 'Expiration Date', 'Query Parameter', '?17=271231 (YYMMDD)'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'gs1_digital_link_suite',
    preset: 'gtin-upc-ean-check-digit',
    label: 'GTIN Check Digit',
    name: 'GTIN, UPC-A & EAN-13 Check-Digit Validator',
    title: 'GTIN, UPC & EAN Check-Digit Validator | Toolkit Gen',
    description:
      'Validate and auto-fix GTIN-8, UPC-A (12), EAN-13, and GTIN-14 modulo-10 check digits locally in your browser.',
    quickAnswer:
      'GS1 barcodes use a weighted modulo-10 check digit (alternating 3x and 1x weights from the rightmost payload digit) to catch scanning and typing errors. Enter any 8, 12, 13, or 14 digit GTIN/UPC/EAN here to verify validity or auto-calculate the exact check digit.',
    queryParams: { preset: 'gtin-upc-ean-check-digit', tab: 'validator' },
    howTo: [
      { name: 'Enter your UPC, EAN, or GTIN', text: 'Paste an 8, 12, 13, or 14 digit product code into the validator.' },
      { name: 'Inspect expected vs actual check digit', text: 'The modulo-10 engine immediately highlights whether the final digit matches GS1 math.' },
      { name: 'Copy the corrected GTIN', text: 'Use the auto-corrected GTIN or padded GTIN-14 for Amazon, Shopify, or GS1 labels.' },
    ],
    faq: [
      {
        q: 'How is a GS1 check digit calculated?',
        a: 'Multiply alternating payload digits from right to left by 3 and 1, sum the products, and subtract the sum from the next multiple of 10.',
      },
    ],
    articleHtml: makeTable(
      'GTIN family length and usage reference table',
      'GTIN-8, UPC-A, EAN-13 & GTIN-14 Format Reference',
      'All four GS1 GTIN formats share the exact same modulo-10 check-digit algorithm.',
      ['Format', 'Total Digits', 'Payload + Check', 'Primary Use Case'],
      [
        ['GTIN-8 (EAN-8)', '8', '7 + 1 check', 'Small retail packaging'],
        ['GTIN-12 (UPC-A)', '12', '11 + 1 check', 'North American retail POS'],
        ['GTIN-13 (EAN-13)', '13', '12 + 1 check', 'Global & European retail POS'],
        ['GTIN-14 (ITF-14)', '14', '1 indicator + 12 + 1 check', 'Outer cartons, cases & GS1 Digital Link'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'gs1_digital_link_suite',
    preset: 'upc-to-gtin14-converter',
    label: 'UPC -> GTIN-14',
    name: 'UPC-A / EAN-13 to GTIN-14 Converter',
    title: 'UPC / EAN to GTIN-14 Converter | Toolkit Gen',
    description:
      'Convert 12-digit UPC-A or 13-digit EAN-13 retail codes into 14-digit GTIN-14 carton/case codes with indicator digits 0-8.',
    quickAnswer:
      'Creating an outer case or master carton GTIN-14 from a retail UPC-A or EAN-13 requires prepending a packaging indicator digit (1 through 8), zero-padding to 13 digits, and recalculating the final modulo-10 check digit. Convert any retail code to GTIN-14 locally here.',
    queryParams: { preset: 'upc-to-gtin14-converter', tab: 'validator' },
    howTo: [
      { name: 'Enter your retail UPC-A or EAN-13', text: 'Type the consumer unit barcode into the GTIN field.' },
      { name: 'Select packaging indicator digit (0-8)', text: 'Use 0 for consumer-unit zero-padding, or 1-8 for distinct case/carton quantities.' },
      { name: 'Copy the recalculated GTIN-14', text: 'The final check digit automatically updates for the new 14-digit packaging level.' },
    ],
    faq: [
      {
        q: 'Does changing the indicator digit change the final check digit?',
        a: 'Yes. Because the indicator digit sits in position 1 (weight 3), changing it from 0 to 1-8 changes the weighted sum and requires recalculating the check digit.',
      },
    ],
    articleHtml: makeTable(
      'GTIN-14 indicator digit definitions table',
      'GTIN-14 Packaging Indicator Digit Rules',
      'Standard GS1 indicator digit conventions for outer cartons and logistics units.',
      ['Indicator Digit', 'Meaning', 'Recalculate Check Digit?'],
      [
        ['0', 'Zero-padded consumer unit (same item)', 'No (value unchanged)'],
        ['1 - 8', 'Fixed-quantity trade grouping (inner pack / master case)', 'Yes (required)'],
        ['9', 'Variable-measure trade item (weight/length)', 'Yes (special logistics)'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'gs1_digital_link_suite',
    preset: 'gs1-ai-batch-expiry-encoder',
    label: 'AI 10/11/17/21',
    name: 'GS1 Application Identifier (AI 10/11/17/21) Encoder',
    title: 'GS1 AI (10/11/17/21) Batch & Expiry | Toolkit Gen',
    description:
      'Encode GS1 Application Identifiers for Batch/Lot (10), Production Date (11), Expiry Date (17), and Serial (21) into Digital Link QR.',
    quickAnswer:
      'Food, pharma, and electronics traceability labels combine GTIN (01) with Batch/Lot (10), Production Date (11), Expiry Date (17), and Serial Number (21). Encode all five GS1 Application Identifiers into both a human-readable AI string and a scannable GS1 Digital Link SVG QR locally.',
    queryParams: { preset: 'gs1-ai-batch-expiry-encoder', tab: 'builder' },
    howTo: [
      { name: 'Enter GTIN (01) and Batch/Lot (10)', text: 'Provide your product GTIN and alphanumeric production lot code.' },
      { name: 'Add YYMMDD dates for AI 11 and AI 17', text: 'Format production and expiration dates strictly as 6 digits (YYMMDD, e.g., 271231).' },
      { name: 'Verify URI and download SVG', text: 'Check both the URI path/query output and element string, then export your SVG QR.' },
    ],
    faq: [
      {
        q: 'What date format do GS1 AI (11) and AI (17) require?',
        a: 'GS1 dates strictly use 6-digit YYMMDD format. For month-only expiration dates, GS1 permits using 00 for the day (e.g., 271200).',
      },
    ],
    articleHtml: makeTable(
      'GS1 traceability application identifiers reference table',
      'Core GS1 Traceability Application Identifiers',
      'Standard AI definitions used in FSMA 204 food traceability, EU DPP, and pharma serialization.',
      ['AI Code', 'Data Content', 'Format / Length', 'Example'],
      [
        ['01', 'Global Trade Item Number', 'Fixed 14 numeric', '09506000134352'],
        ['10', 'Batch or Lot Number', 'Variable up to 20 alphanumeric', 'LOT2026A'],
        ['11', 'Production Date', 'Fixed 6 numeric (YYMMDD)', '260401'],
        ['17', 'Expiration Date', 'Fixed 6 numeric (YYMMDD)', '271231'],
        ['21', 'Serial Number', 'Variable up to 20 alphanumeric', 'SN0042'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
