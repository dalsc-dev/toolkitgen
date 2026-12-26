import { describe, it, expect } from 'vitest';
import {
  parseBankCsv,
  parseMt940,
  parseCamt053Xml,
  parseOfxQbo,
  deduplicateTransactions,
  reconcileStatement,
  generateQboOrOfx,
  generateQif,
} from './logic';

describe('bank_statement_qbo_ofx_converter logic', () => {
  it('parses CSV with accounting parentheses and generates valid QBO with INTU.BID and deterministic FITIDs', () => {
    const csv = `Date,Description,Amount,Fee,Memo
04/10/2026,SAMPLE STRIPE PAYOUT,1200.00,35.10,Batch 01
04/12/2026,SAMPLE CLOUD HOSTING,(149.50),0,Monthly`;
    const txns = parseBankCsv(csv, true);
    expect(txns.length).toBe(3); // 2 txns + 1 auto-split fee
    expect(txns[1].amount).toBe(-35.1);
    expect(txns[2].amount).toBe(-149.5);
    expect(new Set(txns.map((t) => t.fitid)).size).toBe(3);

    const qbo = generateQboOrOfx(txns, {
      intuBid: '3000',
      bankId: '000000000',
      acctId: '0000123456',
      acctType: 'CHECKING',
      currency: 'USD',
      format: 'QBO',
    });
    expect(qbo).toContain('<INTU.BID>3000');
    expect(qbo).toContain('<FITID>');
    expect(qbo).toContain('<TRNAMT>-149.50');

    // Round-trip OFX/QBO viewer parse
    const parsedBack = parseOfxQbo(qbo);
    expect(parsedBack.length).toBe(3);
    expect(parsedBack[2].amount).toBe(-149.5);
  });

  it('parses SWIFT MT940 statements accurately', () => {
    const mt940 = `:20:SYNTHETIC001
:25:0000123456
:61:2604150415D250,75NTRFNONREF
:86:SAMPLE SUPPLIER WIRE
:61:2604160416C1500,00NTRFNONREF
:86:SAMPLE CLIENT INVOICE 104`;
    const txns = parseMt940(mt940);
    expect(txns.length).toBe(2);
    expect(txns[0].date).toBe('2026-04-15');
    expect(txns[0].amount).toBe(-250.75);
    expect(txns[1].amount).toBe(1500);
  });

  it('parses ISO 20022 CAMT.053 XML statements accurately', () => {
    const xml = `<Document><BkToCstmrStmt><Stmt>
      <Ntry><Amt Ccy="EUR">420.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><BookgDt><Dt>2026-04-18</Dt></BookgDt><NtryDtls><TxDtls><RmtInf><Ustrd>SAMPLE OFFICE RENT</Ustrd></RmtInf></TxDtls></NtryDtls></Ntry>
      <Ntry><Amt Ccy="EUR">2400.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><BookgDt><Dt>2026-04-19</Dt></BookgDt><NtryDtls><TxDtls><RmtInf><Ustrd>SAMPLE RETAINER</Ustrd></RmtInf></TxDtls></NtryDtls></Ntry>
    </Stmt></BkToCstmrStmt></Document>`;
    const txns = parseCamt053Xml(xml);
    expect(txns.length).toBe(2);
    expect(txns[0].amount).toBe(-420);
    expect(txns[1].amount).toBe(2400);
  });

  it('deduplicates transactions, reconciles opening/closing balances, and emits QIF', () => {
    const txns = parseBankCsv(`Date,Description,Amount
2026-04-01,SAMPLE DEPOSIT,1000.00
2026-04-01,SAMPLE DEPOSIT,1000.00
2026-04-02,SAMPLE EXPENSE,-200.00`);
    const dedup = deduplicateTransactions(txns);
    expect(dedup.removed).toBe(1);
    expect(dedup.unique.length).toBe(2);

    const recon = reconcileStatement(dedup.unique, 500, 1300);
    expect(recon.reconciled).toBe(true);
    expect(recon.discrepancy).toBe(0);

    const qif = generateQif(dedup.unique);
    expect(qif).toContain('!Type:Bank');
    expect(qif).toContain('T-200.00');
  });
});
