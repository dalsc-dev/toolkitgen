import { describe, it, expect } from 'vitest';
import {
  parseGmcXmlFeed,
  validateGmcFeed,
  cleanProductCopy,
  convertToChannelFeedCsv,
  generateVariantSkuMatrix,
  matchGoogleTaxonomy,
} from './logic';

describe('ecommerce_feed_validator_suite logic', () => {
  it('parses GMC namespaced XML tags (g:id, g:title, g:price, g:gtin, g:image_link)', () => {
    const xml = `<?xml version="1.0"?>
    <rss xmlns:g="http://base.google.com/ns/1.0" version="2.0"><channel>
      <item>
        <g:id>SKU-100</g:id>
        <g:title>Running Shoes Men</g:title>
        <g:price>89.99 USD</g:price>
        <g:availability>in_stock</g:availability>
        <g:image_link>https://example.com/shoe.jpg</g:image_link>
        <g:gtin>9506000134352</g:gtin>
      </item>
      <item>
        <g:id>SKU-101</g:id>
        <g:title>FREE SHIPPING BEST PRICE SHOE</g:title>
        <g:price>49.99</g:price>
        <g:availability>available</g:availability>
        <g:gtin>9506000134359</g:gtin>
      </item>
    </channel></rss>`;

    const items = parseGmcXmlFeed(xml);
    expect(items.length).toBe(2);
    expect(items[0].id).toBe('SKU-100');
    expect(items[0].gtin).toBe('9506000134352');

    const audit = validateGmcFeed(items);
    expect(audit.passCount).toBe(1);
    expect(audit.errorCount).toBeGreaterThanOrEqual(3); // missing currency, bad availability, bad image_link, bad gtin
  });

  it('cleans HTML tags, ALL CAPS, and GMC-banned promo phrases', () => {
    const cleaned = cleanProductCopy('<b>FREE SHIPPING!!</b> CLASSIC COTTON HOODIE - BEST PRICE');
    expect(cleaned).not.toContain('<b>');
    expect(cleaned.toLowerCase()).not.toContain('free shipping');
    expect(cleaned.toLowerCase()).not.toContain('best price');
    expect(cleaned).toContain('Classic Cotton Hoodie');
  });

  it('converts feed items to Meta/TikTok/Pinterest CSV with UTF-8 BOM', () => {
    const items = parseGmcXmlFeed(
      `<rss xmlns:g="http://base.google.com/ns/1.0"><channel><item><g:id>1</g:id><g:title>Mug</g:title><g:price>15.00 USD</g:price><g:availability>in_stock</g:availability><g:image_link>https://example.com/m.jpg</g:image_link><g:link>https://example.com/p/1</g:link><g:brand>Acme</g:brand><g:gtin>9506000134352</g:gtin></item></channel></rss>`
    );
    const tiktok = convertToChannelFeedCsv(items, 'tiktok');
    expect(tiktok.startsWith('\uFEFFsku_id,title')).toBe(true);
    expect(tiktok).toContain('15.00 USD');
  });

  it('generates Shopify Size x Color SKU matrix and matches static Google taxonomy', () => {
    const mat = generateVariantSkuMatrix('TEE', 'Cotton Tee', ['S', 'M', 'L'], ['Black', 'White'], '24.99');
    expect(mat.rows.length).toBe(6);
    expect(mat.rows[0].sku).toBe('TEE-BLA-S');
    expect(matchGoogleTaxonomy('Wireless Running Earbuds').id).toBe(222);
  });
});
