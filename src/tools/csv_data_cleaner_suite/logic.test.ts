import { describe, it, expect } from 'vitest';
import {
  parseCsvRfc4180,
  serializeCsvRfc4180,
  cleanCsvRows,
  splitCsvAsync,
  diffCsvRows,
  flattenJsonToCsv,
} from './logic';

describe('csv_data_cleaner_suite logic', () => {
  it('parses RFC 4180 quoted commas, escaped quotes, UTF-8 BOM, and multiline quoted fields', () => {
    const raw = '\uFEFFName,Notes,Amount\r\n"Acme, Corp","Line 1\nLine ""2""","$1,250.50"\r\nBob,Simple,42';
    const rows = parseCsvRfc4180(raw);
    expect(rows.length).toBe(3);
    expect(rows[0]).toEqual(['Name', 'Notes', 'Amount']);
    expect(rows[1]).toEqual(['Acme, Corp', 'Line 1\nLine "2"', '$1,250.50']);
    expect(rows[2]).toEqual(['Bob', 'Simple', '42']);
  });

  it('serializes with UTF-8 BOM and proper RFC 4180 escaping', () => {
    const out = serializeCsvRfc4180([['A', 'B'], ['x,y', 'say "hi"']], true);
    expect(out.startsWith('\uFEFF')).toBe(true);
    expect(out).toContain('"x,y","say ""hi"""');
  });

  it('removes blank rows, deduplicates, and normalizes dates, currency, and contacts', () => {
    const raw = [
      ['Name', 'Email', 'Phone', 'Date', 'Total'],
      ['Alice', 'ALICE@EXAMPLE.COM', '(555) 123-4567', '04/15/2026', '$1,200.50'],
      ['', '', '', '', ''],
      ['Alice', 'alice@example.com', '5551234567', '04/15/2026', '$1,200.50'],
      ['Hans', 'hans@example.de', '+49 30 12345678', '2026/5/9', '1.234,56'],
    ];
    const res = cleanCsvRows(raw, {
      removeBlankRows: true,
      deduplicate: true,
      dedupeColumnIndex: 1,
      normalizeDates: true,
      normalizeNumbers: true,
      cleanEmailsPhones: true,
      trimCells: true,
    });
    expect(res.blankRowsRemoved).toBe(1);
    expect(res.duplicatesRemoved).toBe(1);
    expect(res.rows.length).toBe(2);
    expect(res.rows[0]).toEqual(['Alice', 'alice@example.com', '5551234567', '2026-04-15', '1200.50']);
    expect(res.rows[1]).toEqual(['Hans', 'hans@example.de', '+493012345678', '2026-05-09', '1234.56']);
  });

  it('splits CSV asynchronously into header-preserving chunks with UTF-8 BOM', async () => {
    const headers = ['id', 'name'];
    const rows = [
      ['1', 'A'],
      ['2', 'B'],
      ['3', 'C'],
      ['4', 'D'],
      ['5', 'E'],
    ];
    const chunks = await splitCsvAsync(headers, rows, 2, true);
    expect(chunks.length).toBe(3);
    expect(chunks[0].rowCount).toBe(2);
    expect(chunks[2].rowCount).toBe(1);
    expect(chunks[0].content.startsWith('\uFEFFid,name')).toBe(true);
  });

  it('diffs two CSV tables accurately', () => {
    const base = [['id', 'val'], ['1', 'A'], ['2', 'B']];
    const next = [['id', 'val'], ['1', 'A'], ['3', 'C']];
    const diff = diffCsvRows(base, next);
    expect(diff.unchangedCount).toBe(1);
    expect(diff.added).toEqual([['3', 'C']]);
    expect(diff.removed).toEqual([['2', 'B']]);
  });

  it('flattens nested JSON objects into RFC 4180 CSV', () => {
    const json = JSON.stringify([
      { id: 1, customer: { name: 'Acme, Inc', tier: 'Pro' }, tags: ['b2b', 'eu'] },
      { id: 2, customer: { name: 'Beta', tier: 'Free' }, tags: ['us'] },
    ]);
    const res = flattenJsonToCsv(json, true);
    expect(res.headers).toEqual(['id', 'customer.name', 'customer.tier', 'tags']);
    expect(res.rows[0]).toEqual(['1', 'Acme, Inc', 'Pro', 'b2b; eu']);
    expect(res.csv.startsWith('\uFEFF')).toBe(true);
  });
});
