import { describe, it, expect } from 'vitest';
import {
  detectInvisibleChars,
  stripInvisibleChars,
  normalizeSmartPunctuation,
  formatAiToCleanDocs,
  repairLlmJson,
  diffPromptLines,
} from './logic';

describe('ai_text_prompt_cleaner_suite logic', () => {
  it('detects and strips zero-width spaces and NBSP codepoints accurately', () => {
    const sample = `Hello\u200Bworld\uFEFF\u00A0test\u200D`;
    const found = detectInvisibleChars(sample);
    expect(found.total).toBe(4);
    expect(found.findings.some((f) => f.codePoint === 'U+200B')).toBe(true);
    expect(stripInvisibleChars(sample)).toBe('Helloworld test');
  });

  it('normalizes curly quotes, em-dashes, en-dashes, and ellipses', () => {
    const res = normalizeSmartPunctuation('\u201CHello\u201D \u2014 it\u2019s ready\u2026');
    expect(res.text).toBe('"Hello"  -  it\'s ready...'.replace('  -  ', ' - '));
    expect(res.replacements).toBe(5);
  });

  it('repairs broken LLM JSON with string-aware tokenizer preserving apostrophes and URLs inside strings', () => {
    const broken = "```json\n{\n  status: 'ok',\n  note: \"It's working: https://example.com/a:b\",\n  items: ['a', 'b',],\n}\n```";
    const res = repairLlmJson(broken);
    expect(res.valid).toBe(true);
    const parsed = JSON.parse(res.repaired);
    expect(parsed.status).toBe('ok');
    expect(parsed.note).toBe("It's working: https://example.com/a:b");
    expect(parsed.items).toEqual(['a', 'b']);
  });

  it('formats AI markdown to clean docs and diffs two prompt versions', () => {
    const docs = formatAiToCleanDocs('## Summary\n- **Point 1** with `code`');
    expect(docs.plainText).toBe('Summary\n- Point 1 with code');
    expect(docs.safeHtml).toContain('<h3>Summary</h3>');

    const diff = diffPromptLines('Line 1\nOld line', 'Line 1\nNew line');
    expect(diff.some((d) => d.type === 'removed' && d.text === 'Old line')).toBe(true);
    expect(diff.some((d) => d.type === 'added' && d.text === 'New line')).toBe(true);
  });
});
