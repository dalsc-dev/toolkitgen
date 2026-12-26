import { useState, useEffect } from 'preact/hooks';
import {
  parseGmcXmlFeed,
  parseFeedCsv,
  validateGmcFeed,
  cleanProductCopy,
  convertToChannelFeedCsv,
  generateVariantSkuMatrix,
  matchGoogleTaxonomy,
} from './logic';

interface Props {
  initialPreset?: string;
  initialTab?: FeedTab;
}

type FeedTab = 'validate' | 'convert' | 'clean' | 'matrix' | 'images';

const SAMPLE_GMC_XML = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <item>
      <g:id>SKU-1001</g:id>
      <g:title>Merino Wool Running Shoes - Men's</g:title>
      <g:description>Lightweight breathable running shoes.</g:description>
      <g:price>119.00 USD</g:price>
      <g:availability>in_stock</g:availability>
      <g:link>https://example.com/products/merino-runner</g:link>
      <g:image_link>https://example.com/images/merino-runner.jpg</g:image_link>
      <g:brand>SampleBrand</g:brand>
      <g:gtin>9506000134352</g:gtin>
    </item>
    <item>
      <g:id>SKU-1002</g:id>
      <g:title>FREE SHIPPING!! WIRELESS EARBUDS BEST PRICE</g:title>
      <g:description>&lt;p&gt;Buy now limited time offer!&lt;/p&gt;</g:description>
      <g:price>49.99</g:price>
      <g:availability>available</g:availability>
      <g:link>https://example.com/products/earbuds</g:link>
      <g:image_link>https://example.com/images/earbuds.jpg</g:image_link>
      <g:brand>SampleBrand</g:brand>
      <g:gtin>9506000134359</g:gtin>
    </item>
  </channel>
</rss>`;

const PRESET_TABS: Record<string, FeedTab> = {
  'google-merchant-center-feed-validator': 'validate',
  'shopify-csv-to-meta-tiktok-feed': 'convert',
  'gmc-product-title-cleaner': 'clean',
  'shopify-variant-sku-matrix-generator': 'matrix',
};

export default function EcommerceFeedIsland({ initialPreset, initialTab }: Props) {
  const [tab, setTab] = useState<FeedTab>(
    initialTab || (initialPreset && PRESET_TABS[initialPreset]) || 'validate'
  );
  const [feedText, setFeedText] = useState(SAMPLE_GMC_XML);
  const [channel, setChannel] = useState<'meta' | 'tiktok' | 'pinterest'>('meta');
  const [baseSku, setBaseSku] = useState('HOOD');
  const [prodTitle, setProdTitle] = useState('Organic Cotton Hoodie');
  const [sizesStr, setSizesStr] = useState('S, M, L, XL');
  const [colorsStr, setColorsStr] = useState('Black, Navy, Olive');
  const [unitPrice, setUnitPrice] = useState('59.00');
  const [imgChecks, setImgChecks] = useState<
    Array<{ name: string; width: number; height: number; ratio: string; passGmc: boolean; note: string }>
  >([]);
  const [copyMsg, setCopyMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) setTab(PRESET_TABS[p]);
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      parseGmcXmlFeed,
      parseFeedCsv,
      validateGmcFeed,
      cleanProductCopy,
      convertToChannelFeedCsv,
      generateVariantSkuMatrix,
      matchGoogleTaxonomy,
    };
  }, [initialPreset]);

  const isXml = feedText.trim().startsWith('<');
  const items = isXml ? parseGmcXmlFeed(feedText) : parseFeedCsv(feedText);
  const audit = validateGmcFeed(items);
  const matrix = generateVariantSkuMatrix(
    baseSku,
    prodTitle,
    sizesStr.split(',').map((s) => s.trim()),
    colorsStr.split(',').map((c) => c.trim()),
    unitPrice
  );

  const handleFeedUpload = (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    setErrorMsg('');
    f.text()
      .then((t) => setFeedText(t))
      .catch(() => setErrorMsg('Could not read uploaded feed file.'));
  };

  const handleImageUpload = async (e: Event) => {
    const files = (e.target as HTMLInputElement).files;
    if (!files || !files.length) return;
    setErrorMsg('');
    const results: Array<{ name: string; width: number; height: number; ratio: string; passGmc: boolean; note: string }> = [];
    for (const file of Array.from(files).slice(0, 25)) {
      try {
        if (typeof createImageBitmap === 'function') {
          const bitmap = await createImageBitmap(file);
          const w = bitmap.width;
          const h = bitmap.height;
          // Guardrail #1: immediately close ImageBitmap to avoid memory leaks on batches
          bitmap.close();
          const passGmc = w >= 250 && h >= 250;
          const ratio = (w / Math.max(1, h)).toFixed(2);
          results.push({
            name: file.name,
            width: w,
            height: h,
            ratio: `${ratio}:1`,
            passGmc,
            note: passGmc ? 'Meets GMC apparel (>=250px) & standard (>=100px)' : 'Below 250x250 px apparel minimum',
          });
        }
      } catch {
        results.push({ name: file.name, width: 0, height: 0, ratio: '--', passGmc: false, note: 'Unsupported image' });
      }
    }
    setImgChecks(results);
  };

  const downloadCsv = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const map: Record<FeedTab, string> = {
      validate: 'google-merchant-center-feed-validator',
      convert: 'shopify-csv-to-meta-tiktok-feed',
      clean: 'gmc-product-title-cleaner',
      matrix: 'shopify-variant-sku-matrix-generator',
      images: 'google-merchant-center-feed-validator',
    };
    const url = `${window.location.origin}/tool/ecommerce_feed_validator_suite?preset=${map[tab]}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopyMsg('Share link copied');
      setTimeout(() => setCopyMsg(''), 2200);
    });
  };

  const handleExportAuditPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 760, 350);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('Toolkit Gen - E-Commerce Product Feed Audit Card', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Local Browser Processing - Feeds Never Leave Device | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`Items Audited: ${audit.totalItems} | Passing: ${audit.passCount}`, 32, 132);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`GMC Disapproval Errors: ${audit.errorCount} | Editorial Warnings: ${audit.warningCount}`, 32, 170);
    ctx.fillText(`SKU Matrix Ready: ${matrix.rows.length} variants | Images Checked: ${imgChecks.length}`, 32, 206);

    const a = document.createElement('a');
    a.download = 'gmc-feed-audit.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div data-testid="feed-suite-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">E-Commerce Product Feed &amp; GMC Validator Suite</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Local Browser Processing - Google Merchant XML/CSV, Shopify -&gt; Meta/TikTok, GTIN &amp; SKU Matrix
          </p>
        </div>
        <label class="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold cursor-pointer">
          Upload XML / CSV Feed
          <input type="file" accept=".xml,.csv,.txt" onChange={handleFeedUpload} class="hidden" />
        </label>
      </div>

      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['validate', '1. GMC XML/CSV Validator'],
            ['convert', '2. Shopify -> Meta/TikTok'],
            ['clean', '3. Title Cleaner & Taxonomy'],
            ['matrix', '4. Variant & SKU Matrix'],
            ['images', '5. Local Image Checker'],
          ] as Array<[FeedTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            class={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              tab === id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div class="p-5 space-y-5">
        {(tab === 'validate' || tab === 'convert' || tab === 'clean') && (
          <textarea
            value={feedText}
            onInput={(e) => setFeedText((e.target as HTMLTextAreaElement).value)}
            rows={6}
            class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
            aria-label="Product feed XML or CSV input"
          />
        )}

        {tab === 'validate' && (
          <div class="space-y-4">
            <div data-testid="feed-audit-stats" class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Products</div>
                <div class="text-lg font-black text-slate-900">{audit.totalItems}</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Clean Pass</div>
                <div class="text-lg font-black text-emerald-700">{audit.passCount}</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">GMC Errors</div>
                <div class="text-lg font-black text-rose-600">{audit.errorCount}</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Warnings</div>
                <div class="text-lg font-black text-amber-700">{audit.warningCount}</div>
              </div>
            </div>
            {audit.issues.length > 0 && (
              <div class="overflow-x-auto rounded-xl border border-slate-200">
                <table class="min-w-full text-left text-xs">
                  <thead class="bg-slate-900 text-white">
                    <tr>
                      <th class="px-3 py-2">SKU / ID</th>
                      <th class="px-3 py-2">Severity</th>
                      <th class="px-3 py-2">Field</th>
                      <th class="px-3 py-2">Diagnostic Message</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    {audit.issues.slice(0, 12).map((iss, idx) => (
                      <tr key={idx}>
                        <td class="px-3 py-2 font-mono font-bold">{iss.id}</td>
                        <td class={`px-3 py-2 font-bold uppercase ${iss.severity === 'error' ? 'text-rose-700' : 'text-amber-700'}`}>
                          {iss.severity}
                        </td>
                        <td class="px-3 py-2 font-mono">{iss.field}</td>
                        <td class="px-3 py-2 text-slate-700">{iss.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'convert' && (
          <div class="space-y-3 text-xs">
            <div class="flex flex-wrap items-center gap-3">
              <label class="font-bold text-slate-700">
                Target Ad Channel:
                <select
                  value={channel}
                  onChange={(e) => setChannel((e.target as HTMLSelectElement).value as any)}
                  class="ml-2 rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value="meta">Meta Commerce Manager (Facebook / IG)</option>
                  <option value="tiktok">TikTok Shop / Catalog</option>
                  <option value="pinterest">Pinterest Catalogs</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => downloadCsv(convertToChannelFeedCsv(items, channel), `${channel}-product-feed.csv`)}
                class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
              >
                Download {channel.toUpperCase()} CSV ({items.length} items)
              </button>
            </div>
          </div>
        )}

        {tab === 'clean' && (
          <div class="space-y-3 text-xs">
            {items.slice(0, 8).map((it, idx) => {
              const cleaned = cleanProductCopy(it.title);
              const tax = matchGoogleTaxonomy(cleaned);
              return (
                <div key={idx} class="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                  <div class="font-mono text-slate-500">Before: {it.title}</div>
                  <div class="font-bold text-slate-900">After Clean: {cleaned}</div>
                  <div class="text-indigo-700">Suggested Taxonomy: {tax.category} {tax.id ? `(ID ${tax.id})` : ''}</div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'matrix' && (
          <div class="space-y-4 text-xs">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="block">
                <span class="font-bold text-slate-700">Base SKU Prefix</span>
                <input value={baseSku} onInput={(e) => setBaseSku((e.target as HTMLInputElement).value)} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </label>
              <label class="block">
                <span class="font-bold text-slate-700">Product Title</span>
                <input value={prodTitle} onInput={(e) => setProdTitle((e.target as HTMLInputElement).value)} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5" />
              </label>
              <label class="block">
                <span class="font-bold text-slate-700">Unit Price</span>
                <input value={unitPrice} onInput={(e) => setUnitPrice((e.target as HTMLInputElement).value)} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </label>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block">
                <span class="font-bold text-slate-700">Sizes (comma-separated)</span>
                <input value={sizesStr} onInput={(e) => setSizesStr((e.target as HTMLInputElement).value)} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5" />
              </label>
              <label class="block">
                <span class="font-bold text-slate-700">Colors (comma-separated)</span>
                <input value={colorsStr} onInput={(e) => setColorsStr((e.target as HTMLInputElement).value)} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5" />
              </label>
            </div>
            <button
              type="button"
              onClick={() => downloadCsv(matrix.csv, `${baseSku.toLowerCase()}-shopify-variants.csv`)}
              class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
            >
              Download Shopify Variant CSV ({matrix.rows.length} SKUs)
            </button>
          </div>
        )}

        {tab === 'images' && (
          <div class="space-y-3 text-xs">
            <label class="inline-block px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold cursor-pointer">
              Select Local Product Images (Up to 25)
              <input type="file" multiple accept="image/*" onChange={handleImageUpload} class="hidden" />
            </label>
            <p class="text-slate-600">
              Checks pixel dimensions &amp; aspect ratios locally via <code>createImageBitmap()</code> and immediately frees GPU/image memory (<code>bitmap.close()</code>).
            </p>
            {imgChecks.length > 0 && (
              <div class="space-y-2">
                {imgChecks.map((img, i) => (
                  <div key={i} class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap justify-between gap-2">
                    <span class="font-mono font-bold text-slate-900">{img.name} ({img.width}x{img.height}, {img.ratio})</span>
                    <span class={img.passGmc ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>{img.note}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">{errorMsg}</div>
        )}

        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={handleExportAuditPng} class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800">
            Export Audit Card (PNG)
          </button>
          <button type="button" onClick={handleCopyShareLink} class="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50">
            Copy Shareable Preset Link
          </button>
          {copyMsg && <span class="text-xs font-semibold text-emerald-700">{copyMsg}</span>}
        </div>

        {!errorMsg && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need Scheduled Feed Audits, Multi-Store Catalog Rules, or Team Access?</strong>{' '}
              Join the early B2B Pro waitlist for ecommerce &amp; PPC agencies.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20Ecommerce%20Feed%20Validator%20Suite"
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
