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

export const ECOMMERCE_FEED_PRESETS: PresetConfig[] = [
  {
    toolId: 'ecommerce_feed_validator_suite',
    preset: 'google-merchant-center-feed-validator',
    label: 'GMC Validator',
    name: 'Google Merchant Center XML & CSV Feed Validator',
    title: 'Google Merchant Center Feed Validator | Toolkit Gen',
    description:
      'Validate Google Shopping XML (g:id, g:price, g:gtin) and CSV product feeds locally for disapproval errors before uploading to GMC.',
    quickAnswer:
      'Google Merchant Center disapproves items for missing g:price ISO currencies, invalid availability enums, >150-char titles, or broken GTIN check digits. Drop your GMC XML or CSV feed here to audit every product locally without uploading catalog data.',
    queryParams: { preset: 'google-merchant-center-feed-validator', tab: 'validate' },
    howTo: [
      { name: 'Upload your GMC XML or CSV feed', text: 'Select your Google Shopping XML (with g: namespace tags) or CSV export locally.' },
      { name: 'Review GMC disapproval errors vs warnings', text: 'Inspect exact SKU IDs failing currency, availability, GTIN Mod-10, or title length rules.' },
      { name: 'Export audit card or cleaned feed', text: 'Download a PNG audit card for your team or convert to clean channel CSV.' },
    ],
    faq: [
      {
        q: 'Does the validator parse Google Shopping g: XML namespaces?',
        a: 'Yes. It matches g:id, g:title, g:price, g:availability, g:gtin, and g:image_link via localName namespace-aware parsing.',
      },
    ],
    articleHtml: makeTable(
      'Google Merchant Center core attribute requirements table',
      'Google Merchant Center Core Attribute Requirements',
      'Mandatory attributes verified across every XML/CSV item to prevent Shopping Ads disapprovals.',
      ['GMC Attribute', 'Required Format', 'Common Disapproval Cause'],
      [
        ['g:price', 'Number + ISO 4217 currency (49.99 USD)', 'Missing currency code'],
        ['g:availability', 'in_stock, out_of_stock, preorder, backorder', 'Custom values like "available"'],
        ['g:title', 'Max 150 chars, no promo spam', 'ALL CAPS or "FREE SHIPPING"'],
        ['g:gtin', 'Valid Mod-10 GTIN-8/12/13/14', 'Wrong check digit or Excel scientific notation'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'ecommerce_feed_validator_suite',
    preset: 'shopify-csv-to-meta-tiktok-feed',
    label: 'Shopify -> Meta',
    name: 'Shopify CSV to Meta, TikTok & Pinterest Feed Converter',
    title: 'Shopify CSV to Meta & TikTok Feed | Toolkit Gen',
    description:
      'Map Shopify product CSV columns into clean Meta Commerce, TikTok Shop, or Pinterest Catalog CSV feeds locally in your browser.',
    quickAnswer:
      'Shopify product exports use column names like Handle, Variant SKU, and Body (HTML) that Meta Commerce Manager, TikTok Shop, and Pinterest reject. Upload your Shopify CSV here to remap headers, strip HTML tags, and download a channel-ready UTF-8 CSV locally.',
    queryParams: { preset: 'shopify-csv-to-meta-tiktok-feed', tab: 'convert' },
    howTo: [
      { name: 'Upload your Shopify product CSV', text: 'Load your store export locally; files never leave your browser.' },
      { name: 'Choose Meta, TikTok, or Pinterest', text: 'Select the destination ad platform to apply its required column schema.' },
      { name: 'Download channel-ready CSV', text: 'Export a UTF-8 BOM CSV with cleaned titles and normalized availability.' },
    ],
    faq: [
      {
        q: 'How does TikTok Catalog differ from Meta Commerce headers?',
        a: 'TikTok Shop/Catalog expects sku_id as the primary identifier column, whereas Meta and Pinterest expect id.',
      },
    ],
    articleHtml: makeTable(
      'Shopify to Meta TikTok Pinterest column mapping table',
      'Shopify -> Meta / TikTok / Pinterest Column Mapping',
      'Deterministic header mapping applied during local conversion.',
      ['Shopify Column', 'Meta / Pinterest', 'TikTok Catalog'],
      [
        ['Variant SKU / Handle', 'id', 'sku_id'],
        ['Title', 'title (cleaned <=150 chars)', 'title (cleaned <=150 chars)'],
        ['Body (HTML)', 'description (HTML stripped)', 'description (HTML stripped)'],
        ['Variant Price', 'price (with ISO currency)', 'price (with ISO currency)'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'ecommerce_feed_validator_suite',
    preset: 'gmc-product-title-cleaner',
    label: 'Title Cleaner',
    name: 'Bulk Product Title Cleaner & Google Taxonomy Helper',
    title: 'GMC Product Title Cleaner & Taxonomy | Toolkit Gen',
    description:
      'Strip raw HTML tags, ALL CAPS, and GMC-banned promo phrases (FREE SHIPPING, BEST PRICE) from product titles and match Google taxonomy locally.',
    quickAnswer:
      'Promotional phrases like FREE SHIPPING or BEST PRICE, raw HTML tags, and ALL CAPS capitalization trigger automated Google Merchant Center editorial disapprovals. Clean your product titles and match Google Product Category IDs locally in your browser.',
    queryParams: { preset: 'gmc-product-title-cleaner', tab: 'clean' },
    howTo: [
      { name: 'Paste or upload your product XML/CSV', text: 'Load product titles and descriptions locally.' },
      { name: 'Inspect cleaned titles and taxonomy IDs', text: 'Review stripped HTML, fixed capitalization, and suggested Google Product Category IDs.' },
      { name: 'Export clean channel CSV', text: 'Download your sanitized catalog from Tab 2 ready for upload.' },
    ],
    faq: [
      {
        q: 'Why does Google disapprove titles with promotional text?',
        a: 'Google Shopping policies restrict titles to core product attributes (Brand + Product Type + Color/Size) and require promotions to live in dedicated sale_price attributes.',
      },
    ],
    articleHtml: makeTable(
      'GMC editorial title cleanup examples table',
      'GMC Editorial Title Cleanup Examples',
      'Before-and-after normalization rules applied locally.',
      ['Violation Type', 'Before', 'After Local Cleanup'],
      [
        ['Promotional Text', 'FREE SHIPPING!! Running Shoes', 'Running Shoes'],
        ['Raw HTML Tags', '<b>Organic Cotton Tee</b>', 'Organic Cotton Tee'],
        ['ALL CAPS', 'WIRELESS BLUETOOTH EARBUDS', 'Wireless Bluetooth Earbuds'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'ecommerce_feed_validator_suite',
    preset: 'shopify-variant-sku-matrix-generator',
    label: 'SKU Matrix',
    name: 'Shopify Variant & SKU Matrix CSV Generator',
    title: 'Shopify Variant & SKU Matrix Generator | Toolkit Gen',
    description:
      'Generate Size x Color variant rows and structured SKUs as a ready-to-import Shopify CSV locally in your browser.',
    quickAnswer:
      'Manually typing 20 to 60 Size x Color variant rows in Shopify spreadsheets causes typos and broken handles. Enter your base SKU prefix, sizes, colors, and price here to generate a structured Shopify variant CSV instantaneously in your browser.',
    queryParams: { preset: 'shopify-variant-sku-matrix-generator', tab: 'matrix' },
    howTo: [
      { name: 'Enter base SKU, title, and price', text: 'Set a short prefix like HOOD and your default variant price.' },
      { name: 'List comma-separated sizes and colors', text: 'Input sizes (S, M, L, XL) and colors (Black, Navy, Olive).' },
      { name: 'Download Shopify variant CSV', text: 'Click Download Shopify Variant CSV for direct import into Shopify Admin.' },
    ],
    faq: [
      {
        q: 'How are variant SKUs formatted?',
        a: 'Each SKU combines your base prefix, 3-letter uppercase color code, and uppercase size (e.g., HOOD-BLK-M).',
      },
    ],
    articleHtml: makeTable(
      'Shopify variant SKU naming convention table',
      'Structured Variant SKU Naming Convention',
      'Consistent SKU patterns simplify warehouse picking, ERP sync, and multi-channel inventory mapping.',
      ['Component', 'Example', 'Purpose'],
      [
        ['Base Style Prefix', 'HOOD', 'Identifies product line'],
        ['Color Code (3 chars)', 'NAV', 'Distinguishes colorway on pick lists'],
        ['Size Suffix', 'XL', 'Prevents fulfillment size swaps'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
