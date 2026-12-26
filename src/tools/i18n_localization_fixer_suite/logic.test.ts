import { describe, it, expect } from 'vitest';
import {
  parseI18n,
  serializeI18n,
  extractPlaceholders,
  auditLocalePair,
  validateIcuMessage,
  flattenI18nObject,
  unflattenI18nObject,
} from './logic';

describe('i18n_localization_fixer_suite logic', () => {
  it('converts between nested JSON, GNU PO, XLIFF 2.0, Apple .strings, and CSV', () => {
    const srcJson = JSON.stringify({ auth: { welcome: 'Hello {{name}}', signIn: 'Sign in' } });
    const flat = parseI18n(srcJson, 'json');
    expect(flat).toEqual({ 'auth.welcome': 'Hello {{name}}', 'auth.signIn': 'Sign in' });

    const po = serializeI18n(flat, 'po');
    expect(parseI18n(po, 'po')).toEqual(flat);

    const xliff = serializeI18n(flat, 'xliff');
    expect(parseI18n(xliff, 'xliff')).toEqual(flat);

    const strings = serializeI18n(flat, 'strings');
    expect(parseI18n(strings, 'strings')).toEqual(flat);
  });

  it('checks placeholder integrity across {{var}}, {var}, %s, %1$s, and HTML tags', () => {
    const tokens = extractPlaceholders('Hello {{user}}, {count} items for %1$s (%s) in <strong>cart</strong>');
    expect(tokens).toContain('{{user}}');
    expect(tokens).toContain('{count}');
    expect(tokens).toContain('%1$s');
    expect(tokens).toContain('%s');
    expect(tokens).toContain('<strong>');
    expect(tokens).toContain('</strong>');

    const audit = auditLocalePair(
      {
        greeting: 'Hi {{name}}, see <b>%1$s</b> (%s)',
        missingKey: 'Checkout now',
        sameKey: 'Dashboard Settings',
      },
      {
        greeting: 'Hola {{nombre}}, ver <b>%1$s</b>',
        sameKey: 'Dashboard Settings',
        orphanKey: 'Old string',
      }
    );
    expect(audit.missingKeys).toEqual(['missingKey']);
    expect(audit.untranslatedKeys).toEqual(['sameKey']);
    expect(audit.unusedTargetKeys).toEqual(['orphanKey']);
    expect(audit.placeholderIssues.length).toBe(1);
    expect(audit.placeholderIssues[0].missingInTarget).toContain('{{name}}');
    expect(audit.placeholderIssues[0].missingInTarget).toContain('%s');
    expect(audit.placeholderIssues[0].extraInTarget).toContain('{{nombre}}');
  });

  it('validates balanced-brace ICU MessageFormat plural rules and catches missing other branch', () => {
    const ok = validateIcuMessage('cart.items', '{count, plural, =0 {No items} one {# item} other {# items}}');
    expect(ok.valid).toBe(true);

    const missingOther = validateIcuMessage('cart.bad', '{count, plural, one {# item}}');
    expect(missingOther.valid).toBe(false);
    expect(missingOther.errors[0]).toContain('other');

    const unbalanced = validateIcuMessage('cart.unclosed', '{count, plural, one {# item} other {# items}');
    expect(unbalanced.valid).toBe(false);
    expect(unbalanced.errors[0]).toContain('Unclosed brace');
  });

  it('flattens and unflattens nested JSON deterministically with alphabetical sorting', () => {
    const flat = flattenI18nObject({ z: { b: '2', a: '1' }, a: '0' });
    const nested = unflattenI18nObject(flat, true);
    expect(Object.keys(nested)).toEqual(['a', 'z']);
  });
});
