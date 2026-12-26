export interface FeedItem {
  id: string;
  title: string;
  description: string;
  price: string;
  availability: string;
  image_link: string;
  link: string;
  gtin: string;
  brand: string;
  sale_price_effective_date?: string;
}

export interface FeedIssue {
  row: number;
  id: string;
  severity: 'error' | 'warning';
  field: string;
  message: string;
}

export interface FeedAuditSummary {
  totalItems: number;
  errorCount: number;
  warningCount: number;
  passCount: number;
  issues: FeedIssue[];
}

const VALID_AVAILABILITY = new Set(['in_stock', 'in stock', 'out_of_stock', 'out of stock', 'preorder', 'backorder']);
const PROMO_PHRASES = [
  /\bfree\s+shipping\b/gi,
  /\bbest\s+price\b/gi,
  /\bbuy\s+now\b/gi,
  /\bcheap(est)?\b/gi,
  /\bhot\s+deal\b/gi,
  /\blimited\s+time\s+offer\b/gi,
  /!{2,}/g,
];

const STATIC_TAXONOMY: Array<{ keywords: string[]; category: string; id: number }> = [
  { keywords: ['shoe', 'sneaker', 'boot', 'running shoe', 'loafer'], category: 'Apparel & Accessories > Shoes', id: 187 },
  { keywords: ['shirt', 'tee', 'hoodie', 'jacket', 'dress', 'jeans'], category: 'Apparel & Accessories > Clothing', id: 1604 },
  { keywords: ['headphone', 'earbud', 'iem', 'speaker', 'microphone'], category: 'Electronics > Audio', id: 222 },
  { keywords: ['laptop', 'monitor', 'keyboard', 'mouse', 'ssd', 'gpu'], category: 'Electronics > Computers', id: 278 },
  { keywords: ['coffee', 'mug', 'blender', 'pan', 'knife', 'kitchen'], category: 'Home & Garden > Kitchen & Dining', id: 638 },
  { keywords: ['serum', 'moisturizer', 'shampoo', 'skincare', 'sunscreen'], category: 'Health & Beauty > Personal Care', id: 469 },
  { keywords: ['chair', 'desk', 'sofa', 'lamp', 'mattress'], category: 'Furniture', id: 436 },
  { keywords: ['dog', 'cat', 'pet', 'collar', 'leash'], category: 'Animals & Pet Supplies', id: 1 },
];

export function computeMod10CheckDigit(payload: string): number {
  const digits = payload.replace(/\D/g, '');
  let sum = 0;
  for (let i = digits.length - 1, pos = 0; i >= 0; i--, pos++) {
    sum += Number(digits[i]) * (pos % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

export function isValidGtin(raw: string): boolean {
  const d = (raw || '').replace(/\D/g, '');
  if (![8, 12, 13, 14].includes(d.length)) return false;
  return Number(d[d.length - 1]) === computeMod10CheckDigit(d.slice(0, -1));
}

function splitCsvRow(line: string): string[] {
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

/**
 * Parses GMC XML feeds matching both bare tags (<title>) and Google Shopping
 * namespaced tags (<g:id>, <g:title>, <g:price>, <g:availability>, <g:gtin>, <g:image_link>).
 * Uses DOMParser localName when available in browsers and a deterministic namespace-aware fallback in Node.
 */
export function parseGmcXmlFeed(xml: string): FeedItem[] {
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const items = Array.from(doc.getElementsByTagName('*')).filter(
      (el) => el.localName === 'item' || el.localName === 'entry'
    );
    if (items.length > 0) {
      const getField = (parent: Element, local: string): string => {
        for (const child of Array.from(parent.children)) {
          if (child.localName === local) return (child.textContent || '').trim();
        }
        return '';
      };
      return items.map((el) => ({
        id: getField(el, 'id'),
        title: getField(el, 'title'),
        description: getField(el, 'description'),
        price: getField(el, 'price'),
        availability: getField(el, 'availability'),
        image_link: getField(el, 'image_link'),
        link: getField(el, 'link'),
        gtin: getField(el, 'gtin'),
        brand: getField(el, 'brand'),
        sale_price_effective_date: getField(el, 'sale_price_effective_date'),
      }));
    }
  }

  // Namespace-aware fallback for Node unit tests
  const itemRe = /<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi;
  const out: FeedItem[] = [];
  let m: RegExpExecArray | null;
  const extract = (block: string, local: string): string => {
    const r = new RegExp(`<(?:[a-zA-Z0-9_-]+:)?${local}\\b[^>]*>([\\s\\S]*?)<\\/(?:[a-zA-Z0-9_-]+:)?${local}>`, 'i').exec(block);
    return r ? r[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim() : '';
  };
  while ((m = itemRe.exec(xml)) !== null) {
    const b = m[1];
    out.push({
      id: extract(b, 'id'),
      title: extract(b, 'title'),
      description: extract(b, 'description'),
      price: extract(b, 'price'),
      availability: extract(b, 'availability'),
      image_link: extract(b, 'image_link'),
      link: extract(b, 'link'),
      gtin: extract(b, 'gtin'),
      brand: extract(b, 'brand'),
      sale_price_effective_date: extract(b, 'sale_price_effective_date'),
    });
  }
  return out;
}

export function parseFeedCsv(csv: string): FeedItem[] {
  const lines = csv
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const headers = splitCsvRow(lines[0]).map((h) => h.toLowerCase());
  const col = (row: string[], names: string[]) => {
    for (const n of names) {
      const idx = headers.indexOf(n);
      if (idx >= 0 && row[idx] !== undefined) return row[idx];
    }
    return '';
  };
  return lines.slice(1).map((line) => {
    const r = splitCsvRow(line);
    return {
      id: col(r, ['id', 'variant sku', 'handle', 'sku']),
      title: col(r, ['title', 'name']),
      description: col(r, ['description', 'body (html)']),
      price: col(r, ['price', 'variant price']),
      availability: col(r, ['availability', 'status']) || 'in_stock',
      image_link: col(r, ['image_link', 'image src', 'image']),
      link: col(r, ['link', 'url']),
      gtin: col(r, ['gtin', 'variant barcode', 'ean', 'upc']),
      brand: col(r, ['brand', 'vendor']),
      sale_price_effective_date: col(r, ['sale_price_effective_date']),
    };
  });
}

export function validateGmcFeed(items: FeedItem[]): FeedAuditSummary {
  const issues: FeedIssue[] = [];
  const erroredRows = new Set<number>();

  items.forEach((item, i) => {
    const row = i + 1;
    const id = item.id || `Row ${row}`;
    const add = (severity: 'error' | 'warning', field: string, message: string) => {
      issues.push({ row, id, severity, field, message });
      if (severity === 'error') erroredRows.add(row);
    };

    if (!item.id) add('error', 'id', 'Missing required [id] attribute.');
    if (!item.title) add('error', 'title', 'Missing required [title] attribute.');
    else if (item.title.length > 150) add('error', 'title', `Title exceeds 150-char GMC cap (${item.title.length} chars).`);
    else if (item.title === item.title.toUpperCase() && item.title.length > 10) {
      add('warning', 'title', 'ALL CAPS title violates GMC editorial guidelines.');
    }

    if (!item.price) add('error', 'price', 'Missing required [price] attribute.');
    else if (!/^\d+(\.\d{1,2})?\s+[A-Z]{3}$/.test(item.price.trim())) {
      add('error', 'price', `Price "${item.price}" must include ISO 4217 currency (e.g., 29.99 USD).`);
    }

    if (!item.availability || !VALID_AVAILABILITY.has(item.availability.toLowerCase())) {
      add('error', 'availability', `Invalid availability "${item.availability}". Use in_stock, out_of_stock, preorder, or backorder.`);
    }

    if (!item.image_link || !/^https?:\/\//i.test(item.image_link)) {
      add('error', 'image_link', 'Missing valid https:// [image_link] URL.');
    }

    if (item.gtin && !isValidGtin(item.gtin)) {
      add('error', 'gtin', `GTIN "${item.gtin}" fails GS1 Mod-10 check digit.`);
    } else if (!item.gtin) {
      add('warning', 'gtin', 'Missing [gtin]; required for branded products with manufacturer barcodes.');
    }

    if (item.sale_price_effective_date && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(item.sale_price_effective_date)) {
      add('warning', 'sale_price_effective_date', 'Use ISO 8601 range (YYYY-MM-DDTHH:MM+00:00/YYYY-MM-DDTHH:MM+00:00).');
    }
  });

  const errorCount = issues.filter((x) => x.severity === 'error').length;
  const warningCount = issues.filter((x) => x.severity === 'warning').length;
  return {
    totalItems: items.length,
    errorCount,
    warningCount,
    passCount: Math.max(0, items.length - erroredRows.size),
    issues,
  };
}

export function cleanProductCopy(text: string): string {
  let out = (text || '').replace(/<[^>]+>/g, ' ');
  for (const re of PROMO_PHRASES) out = out.replace(re, ' ');
  out = out.replace(/\s+/g, ' ').trim();
  if (out.length > 8 && out === out.toUpperCase()) {
    out = out
      .toLowerCase()
      .replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  }
  return out.slice(0, 150);
}

export function convertToChannelFeedCsv(
  items: FeedItem[],
  channel: 'meta' | 'tiktok' | 'pinterest'
): string {
  const esc = (s: string) => (s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s);
  const headers =
    channel === 'meta'
      ? ['id', 'title', 'description', 'availability', 'condition', 'price', 'link', 'image_link', 'brand', 'gtin']
      : channel === 'tiktok'
        ? ['sku_id', 'title', 'description', 'availability', 'condition', 'price', 'link', 'image_link', 'brand', 'gtin']
        : ['id', 'title', 'description', 'link', 'image_link', 'price', 'availability', 'brand', 'gtin'];

  const rows = items.map((it) => {
    const cleanTitle = cleanProductCopy(it.title);
    const cleanDesc = cleanProductCopy(it.description || it.title);
    const avail = it.availability.toLowerCase().includes('out') ? 'out of stock' : 'in stock';
    const price = /^\d+(\.\d{1,2})?$/.test(it.price.trim()) ? `${it.price.trim()} USD` : it.price.trim();
    if (channel === 'pinterest') {
      return [it.id, cleanTitle, cleanDesc, it.link, it.image_link, price, avail, it.brand, it.gtin];
    }
    return [it.id, cleanTitle, cleanDesc, avail, 'new', price, it.link, it.image_link, it.brand, it.gtin];
  });

  return '\uFEFF' + [headers.join(','), ...rows.map((r) => r.map(esc).join(','))].join('\r\n');
}

export function generateVariantSkuMatrix(
  baseSku: string,
  title: string,
  sizes: string[],
  colors: string[],
  price: string
): { rows: Array<{ handle: string; title: string; option1: string; option2: string; sku: string; price: string }>; csv: string } {
  const handle = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product';
  const rows: Array<{ handle: string; title: string; option1: string; option2: string; sku: string; price: string }> = [];
  for (const s of sizes.filter(Boolean)) {
    for (const c of colors.filter(Boolean)) {
      const sku = `${baseSku}-${c.slice(0, 3).toUpperCase()}-${s.toUpperCase()}`.replace(/\s+/g, '');
      rows.push({ handle, title, option1: s, option2: c, sku, price });
    }
  }
  const csvLines = [
    'Handle,Title,Option1 Name,Option1 Value,Option2 Name,Option2 Value,Variant SKU,Variant Price',
    ...rows.map((r) => `${r.handle},"${r.title.replace(/"/g, '""')}",Size,${r.option1},Color,${r.option2},${r.sku},${r.price}`),
  ];
  return { rows, csv: '\uFEFF' + csvLines.join('\r\n') };
}

export function matchGoogleTaxonomy(query: string): { category: string; id: number } {
  const q = (query || '').toLowerCase();
  for (const entry of STATIC_TAXONOMY) {
    if (entry.keywords.some((k) => q.includes(k))) return { category: entry.category, id: entry.id };
  }
  return { category: 'General Merchandise (Specify exact Google taxonomy ID)', id: 0 };
}
