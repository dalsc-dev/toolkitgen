import { describe, expect, it } from 'vitest';
import {
  decodeCap,
  decodeSmd,
  EIA96_MULTIPLIERS,
  EIA96_VALUES,
} from './logic';

describe('smd_resistor_capacitor_decoder logic', () => {
  it('decodes all 96 EIA-96 base values (01..96) accurately', () => {
    expect(EIA96_VALUES).toHaveLength(96);
    for (let i = 1; i <= 96; i++) {
      const code = `${String(i).padStart(2, '0')}A`;
      const res = decodeSmd(code);
      expect(res.ok, code).toBe(true);
      expect(res.notation).toBe('eia-96');
      expect(res.ohms).toBe(EIA96_VALUES[i - 1]);
    }
  });

  it('decodes all EIA-96 multiplier letters (Z/Y/R/X/S/A/B/H/C/D/E/F)', () => {
    const expected: Record<string, number> = {
      Z: 0.1,
      Y: 1,
      R: 1,
      X: 10,
      S: 10,
      A: 100,
      B: 1000,
      H: 1000,
      C: 10000,
      D: 100000,
      E: 1000000,
      F: 10000000,
    };
    expect(Object.keys(EIA96_MULTIPLIERS).sort()).toEqual(Object.keys(expected).sort());
    for (const [letter, ohms] of Object.entries(expected)) {
      const res = decodeSmd(`01${letter}`);
      expect(res.ok, `01${letter}`).toBe(true);
      expect(res.ohms).toBeCloseTo(ohms, 5);
    }
    expect(decodeSmd('01C').formatted).toBe('10 kΩ');
  });

  it('decodes 000 jumper, 4R7, 3-digit, and 4-digit SMD resistors', () => {
    const jumper = decodeSmd('000');
    expect(jumper.ok).toBe(true);
    expect(jumper.ohms).toBe(0);
    expect(jumper.notation).toBe('jumper');

    const r47 = decodeSmd('4R7');
    expect(r47.ok).toBe(true);
    expect(r47.ohms).toBe(4.7);
    expect(r47.formatted).toBe('4.7 Ω');

    const r103 = decodeSmd('103');
    expect(r103.ok).toBe(true);
    expect(r103.ohms).toBe(10000);
    expect(r103.formatted).toBe('10 kΩ');

    const r472 = decodeSmd('472');
    expect(r472.ok).toBe(true);
    expect(r472.ohms).toBe(4700);
    expect(r472.formatted).toBe('4.7 kΩ');

    const r1002 = decodeSmd('1002');
    expect(r1002.ok).toBe(true);
    expect(r1002.ohms).toBe(10000);
    expect(r1002.notation).toBe('4-digit');
  });

  it('decodes ceramic capacitor 104 (100 nF / 0.1 uF), 103, tolerance, and voltage codes', () => {
    const c104 = decodeCap('104');
    expect(c104.ok).toBe(true);
    expect(c104.picofarads).toBe(100000);
    expect(c104.nanofarads).toBe(100);
    expect(c104.microfarads).toBe(0.1);
    expect(c104.formatted).toContain('100 nF');
    expect(c104.formatted).toContain('0.1 µF');

    const c103k = decodeCap('103K');
    expect(c103k.ok).toBe(true);
    expect(c103k.nanofarads).toBe(10);
    expect(c103k.tolerance).toContain('±10%');

    const cVolt = decodeCap('1H104K');
    expect(cVolt.ok).toBe(true);
    expect(cVolt.voltage).toContain('50 V');
    expect(cVolt.nanofarads).toBe(100);
  });

  it('rejects out-of-range EIA-96 codes and malformed markings cleanly', () => {
    expect(decodeSmd('97C').ok).toBe(false);
    expect(decodeSmd('00A').ok).toBe(false);
    expect(decodeSmd('XYZ').ok).toBe(false);
    expect(decodeCap('INVALID').ok).toBe(false);
  });
});
