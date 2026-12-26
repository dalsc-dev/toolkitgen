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

export const I18N_SUITE_PRESETS: PresetConfig[] = [
  {
    toolId: 'i18n_localization_fixer_suite',
    preset: 'json-to-po-xliff-converter',
    label: 'JSON/PO/XLIFF',
    name: 'i18n JSON, PO, XLIFF 2.0, ARB & .strings Converter',
    title: 'i18n JSON to PO, XLIFF & ARB Converter | Toolkit Gen',
    description:
      'Convert localization files between nested JSON, GNU Gettext .po, OASIS XLIFF 2.0, Flutter .arb, Apple .strings, and CSV locally.',
    quickAnswer:
      'Web apps use JSON, mobile teams use Flutter ARB or Apple .strings, and translation agencies request XLIFF 2.0 or GNU PO files. Convert between all six i18n formats deterministically in your browser without uploading proprietary product copy.',
    queryParams: { preset: 'json-to-po-xliff-converter', tab: 'convert' },
    howTo: [
      { name: 'Upload or paste your locale file', text: 'Select your input format (JSON, PO, XLIFF, ARB, .strings, or CSV) locally.' },
      { name: 'Choose your target format', text: 'Pick the output format required by your translator or mobile/web framework.' },
      { name: 'Download sorted localization output', text: 'Export clean, alphabetically sorted keys ready for git commit or TMS import.' },
    ],
    faq: [
      {
        q: 'Does converting nested JSON to PO or XLIFF preserve hierarchy?',
        a: 'Yes. Nested JSON paths are flattened with dot notation (e.g., auth.welcome) so every key round-trips cleanly back into nested JSON.',
      },
    ],
    articleHtml: makeTable(
      'Supported i18n localization file formats table',
      'Supported i18n Localization File Formats',
      'Cross-platform mapping across web, mobile, and enterprise translation management systems.',
      ['Format', 'Primary Ecosystem', 'Structure'],
      [
        ['.json', 'React, Next.js, Vue, i18next, FormatJS', 'Nested or flat key-value objects'],
        ['.po', 'GNU Gettext, WordPress, Django, Linux', 'msgid / msgstr pairs'],
        ['.xliff (v2.0)', 'Enterprise TMS (Crowdin, Phrase, Smartling)', 'XML unit/segment/source/target'],
        ['.arb / .strings', 'Flutter / Apple iOS & macOS', 'JSON + @@locale / "key" = "val";'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'i18n_localization_fixer_suite',
    preset: 'icu-messageformat-validator',
    label: 'ICU Plural Check',
    name: 'ICU MessageFormat & Plural Syntax Validator',
    title: 'ICU MessageFormat & Plural Validator | Toolkit Gen',
    description:
      'Validate ICU MessageFormat balanced braces, plural keywords (zero/one/two/few/many/other), and select fallback branches locally.',
    quickAnswer:
      'A single unclosed curly brace or missing other {...} fallback branch in an ICU MessageFormat string can crash React FormatJS or Angular i18n at runtime. Validate every plural and select expression in your locale files locally before merging.',
    queryParams: { preset: 'icu-messageformat-validator', tab: 'icu' },
    howTo: [
      { name: 'Paste or upload your locale JSON', text: 'Load your translation file into the validator locally.' },
      { name: 'Inspect balanced-brace and plural rules', text: 'The checker flags unclosed braces, invalid plural keywords, and missing other {...} branches.' },
      { name: 'Fix errors before shipping', text: 'Resolve flagged keys and export an audit PNG card for PR review.' },
    ],
    faq: [
      {
        q: 'Why is the other {...} branch mandatory in ICU plural messages?',
        a: 'CLDR plural rules vary by language; ICU requires an explicit other fallback branch so runtime formatters never fail on unexpected numbers.',
      },
    ],
    articleHtml: makeTable(
      'ICU MessageFormat plural validation rules table',
      'ICU MessageFormat Plural & Select Validation Rules',
      'Common syntax mistakes caught automatically before runtime crashes.',
      ['ICU Rule', 'Valid Example', 'Common Bug Caught'],
      [
        ['Balanced Braces', '{count, plural, one {#} other {#}}', 'Missing closing "}" crashes parser'],
        ['Mandatory other', 'one {# item} other {# items}', 'Translator omitted other {...}'],
        ['CLDR Keywords', '=0, zero, one, two, few, many, other', 'Translated keyword (e.g. "eins" instead of "one")'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'i18n_localization_fixer_suite',
    preset: 'i18n-missing-keys-placeholder-check',
    label: 'Placeholder Audit',
    name: 'i18n Missing Keys & Placeholder Integrity Checker',
    title: 'i18n Missing Keys & Placeholder Checker | Toolkit Gen',
    description:
      'Detect missing keys, untranslated strings, unused keys, and broken {{var}}, {var}, %1$s, %s, and HTML tag placeholders locally.',
    quickAnswer:
      'Machine or agency translations often rename variables like {{name}} to {{nombre}} or drop %1$s and HTML tags, breaking UI rendering. Compare your source and target locale JSON files locally here to catch missing keys and placeholder mismatches instantly.',
    queryParams: { preset: 'i18n-missing-keys-placeholder-check', tab: 'audit' },
    howTo: [
      { name: 'Paste Source (en.json) and Target locale', text: 'Load your base locale and translated locale side by side.' },
      { name: 'Review missing, untranslated, and unused keys', text: 'Inspect exact counts and key names in the audit summary.' },
      { name: 'Fix placeholder token mismatches', text: 'Restore any dropped or accidentally translated {{var}}, {var}, %1$s, %s, or HTML tags.' },
    ],
    faq: [
      {
        q: 'Which placeholder syntaxes are checked?',
        a: 'The auditor checks Mustache/i18next {{var}}, ICU {var}, printf positional %1$s / %s / %d, and inline HTML tags like <strong> or </a>.',
      },
    ],
    articleHtml: makeTable(
      'i18n placeholder syntax integrity reference table',
      'Placeholder Syntaxes Verified Across Locales',
      'Every placeholder token in the source string must match the target translation exactly.',
      ['Syntax Family', 'Example Token', 'Risk If Altered'],
      [
        ['i18next / Mustache', '{{name}}', 'Renders literal "{{nombre}}" or undefined'],
        ['ICU / FormatJS', '{count}', 'Missing variable interpolation at runtime'],
        ['Printf / Android / iOS', '%s, %1$s, %d', 'Crash or swapped argument order'],
        ['Inline HTML Tags', '<strong>...</strong>', 'Broken DOM nesting or XSS/layout shift'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'i18n_localization_fixer_suite',
    preset: 'nested-flat-json-i18n-sorter',
    label: 'Nested / Flat',
    name: 'Nested to Flat JSON i18n Key Sorter',
    title: 'Nested to Flat JSON i18n Key Sorter | Toolkit Gen',
    description:
      'Convert between nested and dot-notation flat JSON locale files with deterministic alphabetical key sorting for clean git diffs.',
    quickAnswer:
      'Unsorted i18n JSON files cause noisy merge conflicts across engineering and translation PRs. Flatten or unflatten your locale JSON and sort all keys alphabetically in your browser for deterministic, conflict-free git diffs.',
    queryParams: { preset: 'nested-flat-json-i18n-sorter', tab: 'convert' },
    howTo: [
      { name: 'Paste your JSON locale file', text: 'Load either a nested or dot-notation flat JSON file into the converter.' },
      { name: 'Select JSON output and toggle Nested/Flat', text: 'Switch between hierarchical objects and flat dot-separated keys.' },
      { name: 'Download alphabetically sorted JSON', text: 'Commit deterministic sorted output to eliminate unnecessary git diff noise.' },
    ],
    faq: [
      {
        q: 'Why sort i18n JSON keys alphabetically?',
        a: 'Deterministic alphabetical sorting keeps source and target locale files aligned line-by-line, drastically reducing git merge conflicts.',
      },
    ],
    articleHtml: makeTable(
      'Nested vs flat i18n JSON comparison table',
      'Nested vs. Flat Dot-Notation i18n JSON',
      'Compare how major frontend i18n libraries store translation keys.',
      ['Structure', 'Example', 'Common Libraries'],
      [
        ['Nested JSON', '{ "auth": { "signIn": "Sign in" } }', 'i18next, next-intl, vue-i18n'],
        ['Flat Dot-Notation', '{ "auth.signIn": "Sign in" }', 'FormatJS / react-intl, Angular'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
