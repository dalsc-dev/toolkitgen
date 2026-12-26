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

export const AI_CLEANER_PRESETS: PresetConfig[] = [
  {
    toolId: 'ai_text_prompt_cleaner_suite',
    preset: 'ai-text-to-clean-word-docs',
    label: 'Clean Word/Docs',
    name: 'AI Text to Clean Word & Google Docs Formatter',
    title: 'AI Text to Clean Word & Docs Formatter | Toolkit Gen',
    description:
      'Strip Markdown asterisks, grey background spans, and hidden spaces from ChatGPT/Claude text for clean Word and Google Docs pasting locally.',
    quickAnswer:
      'Copying text from AI chats into Microsoft Word or Google Docs often drags along grey background highlights, raw Markdown asterisks (**bold**), and hidden zero-width spaces. Paste your text here to copy clean rich text or plain text locally without uploading drafts.',
    queryParams: { preset: 'ai-text-to-clean-word-docs', tab: 'docs' },
    howTo: [
      { name: 'Paste your AI-generated Markdown text', text: 'Drop raw output from ChatGPT, Claude, or Gemini into the local input box.' },
      { name: 'Click Copy Clean Rich Text or Plain Text', text: 'Strips Markdown markers and zero-width characters with automatic plain-text clipboard fallback.' },
      { name: 'Paste cleanly into Word or Google Docs', text: 'Document headings and paragraphs adopt your document theme without grey boxes.' },
    ],
    faq: [
      {
        q: 'Does Copy Clean Rich Text work on browsers without ClipboardItem?',
        a: 'Yes. If rich HTML clipboard access is unavailable, it automatically falls back to copying clean plain text via navigator.clipboard.writeText().',
      },
    ],
    articleHtml: makeTable(
      'AI copy-paste formatting fixes table',
      'Common AI Copy-Paste Formatting Fixes',
      'What gets cleaned automatically before pasting into business documents.',
      ['Artifact', 'Cause', 'Clean Output'],
      [
        ['Grey background box', 'Copied dark/light chat container CSS', 'Unstyled semantic paragraphs & headings'],
        ['Literal **asterisks**', 'Unrendered Markdown bold/code ticks', 'Plain clean text'],
        ['Zero-width spaces', 'Hidden Unicode format characters', 'Stripped completely'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'ai_text_prompt_cleaner_suite',
    preset: 'invisible-zero-width-character-remover',
    label: 'Zero-Width Strip',
    name: 'Invisible & Zero-Width Unicode Character Remover',
    title: 'Invisible & Zero-Width Space Remover | Toolkit Gen',
    description:
      'Detect and remove hidden U+200B zero-width spaces, U+FEFF BOMs, U+200C/D joiners, and U+00A0 non-breaking spaces locally.',
    quickAnswer:
      'Hidden Unicode characters like U+200B (Zero-Width Space), U+FEFF (BOM), and U+00A0 (Non-Breaking Space) silently break SQL queries, YAML configs, CSV keys, and code compilers. Inspect exact codepoint counts and strip them in one click locally.',
    queryParams: { preset: 'invisible-zero-width-character-remover', tab: 'invisible' },
    howTo: [
      { name: 'Paste suspicious text or code', text: 'The scanner immediately counts every hidden Unicode codepoint locally.' },
      { name: 'Review detected codepoints', text: 'See exact counts for U+200B, U+200C, U+200D, U+FEFF, and U+00A0.' },
      { name: 'Click Strip All Invisible Characters', text: 'Removes zero-width characters and converts NBSP to standard ASCII spaces.' },
    ],
    faq: [
      {
        q: 'Why do zero-width spaces break JSON and code parsers?',
        a: 'Compilers and JSON parsers treat U+200B as an unexpected token rather than whitespace, causing hard-to-spot syntax errors.',
      },
    ],
    articleHtml: makeTable(
      'Hidden Unicode codepoints reference table',
      'Hidden Unicode Codepoints Detected & Stripped',
      'Exact Unicode format characters audited by the local scanner.',
      ['Codepoint', 'Unicode Name', 'Action'],
      [
        ['U+200B', 'Zero-Width Space (ZWSP)', 'Removed'],
        ['U+200C / U+200D', 'ZWNJ / ZWJ', 'Removed'],
        ['U+FEFF', 'Byte Order Mark / ZWNBSP', 'Removed'],
        ['U+00A0', 'Non-Breaking Space (NBSP)', 'Converted to standard ASCII space (0x20)'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'ai_text_prompt_cleaner_suite',
    preset: 'broken-llm-json-fixer',
    label: 'Broken JSON Fix',
    name: 'Broken LLM JSON & Structured Output Repairer',
    title: 'Broken LLM JSON & Output Repairer | Toolkit Gen',
    description:
      'Fix malformed LLM JSON outputs (markdown fences, trailing commas, single quotes, unquoted keys) using a string-aware tokenizer locally.',
    quickAnswer:
      'LLM JSON responses frequently fail JSON.parse() due to markdown code fences, trailing commas, unquoted keys, or single quotes. This string-aware tokenizer repairs broken JSON locally without corrupting apostrophes or URL colons inside valid string values.',
    queryParams: { preset: 'broken-llm-json-fixer', tab: 'json' },
    howTo: [
      { name: 'Paste malformed LLM JSON', text: 'Drop raw output including ```json fences or trailing commas.' },
      { name: 'Inspect string-aware repairs', text: 'Apostrophes (It\'s) and URLs (https://...) inside strings stay intact while syntax fixes apply.' },
      { name: 'Copy valid RFC 8259 JSON', text: 'Click Copy Clean JSON once the green RFC 8259 validation badge appears.' },
    ],
    faq: [
      {
        q: 'Why is a string-aware tokenizer better than regex replace for fixing JSON?',
        a: 'Naive regex like replace(/\'/g, \'"\') destroys apostrophes inside valid string values such as "It\'s ready". A tokenizer only converts structural single-quoted tokens.',
      },
    ],
    articleHtml: makeTable(
      'Common LLM JSON errors repaired table',
      'Common LLM Structured-Output JSON Errors Repaired',
      'All repairs preserve string literal contents faithfully.',
      ['LLM Output Bug', 'Example', 'Repaired RFC 8259 Output'],
      [
        ['Markdown Fence', '```json { ... } ```', '{ ... }'],
        ['Trailing Comma', '{"tags": ["a", "b",]}', '{"tags": ["a", "b"]}'],
        ['Unquoted Keys / Single Quotes', "{ status: 'ok' }", '{ "status": "ok" }'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'ai_text_prompt_cleaner_suite',
    preset: 'em-dash-smart-quotes-normalizer',
    label: 'Smart Quotes',
    name: 'Em-Dash & Smart-Quotes ASCII Normalizer',
    title: 'Em-Dash & Smart-Quotes Normalizer | Toolkit Gen',
    description:
      'Convert typographic curly quotes, em-dashes, en-dashes, and ellipses to plain ASCII punctuation for CSV, CMS, and code safety locally.',
    quickAnswer:
      'Curly smart quotes, em-dashes, and Unicode ellipses pasted from AI writers or Word documents break SQL strings, CSV importers, and legacy CMS encodings. Normalize all typographic punctuation to plain ASCII locally in one click.',
    queryParams: { preset: 'em-dash-smart-quotes-normalizer', tab: 'quotes' },
    howTo: [
      { name: 'Paste text with curly quotes or em-dashes', text: 'Input your draft copy locally into browser memory.' },
      { name: 'Review normalized ASCII count', text: 'Confirm how many smart quotes, dashes, and ellipses were replaced.' },
      { name: 'Copy ASCII-safe text', text: 'Paste cleanly into code editors, CSV cells, or CMS fields.' },
    ],
    faq: [
      {
        q: 'Which Unicode punctuation characters are normalized?',
        a: 'Left/right curly double quotes (U+201C/D), curly single quotes/apostrophes (U+2018/9), em-dash (U+2014), en-dash (U+2013), and ellipsis (U+2026).',
      },
    ],
    articleHtml: makeTable(
      'Typographic to ASCII punctuation mapping table',
      'Typographic-to-ASCII Punctuation Mapping',
      'Deterministic character replacements for safe CMS and code ingestion.',
      ['Unicode Character', 'Codepoint', 'ASCII Output'],
      [
        ['Curly Double Quotes', 'U+201C / U+201D', '" (straight double quote)'],
        ['Curly Single Quotes', 'U+2018 / U+2019', "' (straight apostrophe)"],
        ['Em-Dash / En-Dash', 'U+2014 / U+2013', ' -  / -'],
        ['Horizontal Ellipsis', 'U+2026', '... (three periods)'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
