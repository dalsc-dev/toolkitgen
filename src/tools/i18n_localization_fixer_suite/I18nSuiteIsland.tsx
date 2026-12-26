import { useState, useEffect } from 'preact/hooks';
import {
  parseI18n,
  serializeI18n,
  auditLocalePair,
  validateIcuMessage,
  type I18nFormat,
} from './logic';

interface Props {
  initialPreset?: string;
  initialTab?: I18nTab;
}

type I18nTab = 'convert' | 'audit' | 'icu' | 'preview';

const SAMPLE_EN = JSON.stringify(
  {
    auth: {
      welcome: 'Welcome {{name}}, you have %1$s new alerts in <strong>inbox</strong>.',
      signIn: 'Sign in',
    },
    cart: {
      items: '{count, plural, =0 {No items} one {# item} other {# items}}',
      checkout: 'Proceed to Checkout',
    },
  },
  null,
  2
);

const SAMPLE_TARGET = JSON.stringify(
  {
    auth: {
      welcome: 'Willkommen {{benutzer}}, Sie haben neue Hinweise in <strong>inbox</strong>.',
      signIn: 'Anmelden',
    },
    cart: {
      items: '{count, plural, one {# Artikel}}',
    },
    legacy: {
      unusedBanner: 'Old promo string',
    },
  },
  null,
  2
);

const PRESET_TABS: Record<string, I18nTab> = {
  'json-to-po-xliff-converter': 'convert',
  'icu-messageformat-validator': 'icu',
  'i18n-missing-keys-placeholder-check': 'audit',
  'nested-flat-json-i18n-sorter': 'convert',
};

export default function I18nSuiteIsland({ initialPreset, initialTab }: Props) {
  const [tab, setTab] = useState<I18nTab>(
    initialTab || (initialPreset && PRESET_TABS[initialPreset]) || 'convert'
  );
  const [inFmt, setInFmt] = useState<I18nFormat>('json');
  const [outFmt, setOutFmt] = useState<I18nFormat>('xliff');
  const [nestedJson, setNestedJson] = useState(true);
  const [sourceText, setSourceText] = useState(SAMPLE_EN);
  const [targetText, setTargetText] = useState(SAMPLE_TARGET);
  const [rtlPreview, setRtlPreview] = useState(false);
  const [expansionPct, setExpansionPct] = useState(35);
  const [copyMsg, setCopyMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) setTab(PRESET_TABS[p]);
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      parseI18n,
      serializeI18n,
      auditLocalePair,
      validateIcuMessage,
    };
  }, [initialPreset]);

  let sourceFlat: Record<string, string> = {};
  let targetFlat: Record<string, string> = {};
  let parseError = '';

  try {
    sourceFlat = parseI18n(sourceText, inFmt);
  } catch (e: any) {
    parseError = `Source parse error: ${e?.message || 'Invalid format'}`;
  }

  try {
    targetFlat = parseI18n(targetText, 'json');
  } catch (e: any) {
    if (!parseError && tab === 'audit') parseError = `Target JSON parse error: ${e?.message || 'Invalid JSON'}`;
  }

  const convertedOutput = !parseError ? serializeI18n(sourceFlat, outFmt, nestedJson) : '';
  const audit = auditLocalePair(sourceFlat, targetFlat);
  const icuChecks = Object.entries({ ...sourceFlat, ...targetFlat }).map(([k, v]) => validateIcuMessage(k, v));
  const icuFailures = icuChecks.filter((c) => !c.valid);

  const handleFileUpload = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (ext === 'po') setInFmt('po');
    else if (ext === 'xliff' || ext === 'xlf') setInFmt('xliff');
    else if (ext === 'arb') setInFmt('arb');
    else if (ext === 'strings') setInFmt('strings');
    else if (ext === 'csv') setInFmt('csv');
    else setInFmt('json');
    file.text().then((t) => setSourceText(t));
  };

  const downloadOutput = () => {
    const blob = new Blob([convertedOutput], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `messages.${outFmt}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const presetMap: Record<I18nTab, string> = {
      convert: 'json-to-po-xliff-converter',
      audit: 'i18n-missing-keys-placeholder-check',
      icu: 'icu-messageformat-validator',
      preview: 'nested-flat-json-i18n-sorter',
    };
    const url = `${window.location.origin}/tool/i18n_localization_fixer_suite?preset=${presetMap[tab]}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopyMsg('Share link copied');
      setTimeout(() => setCopyMsg(''), 2200);
    });
  };

  const handleExportAuditPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 760, 360);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('Toolkit Gen - i18n Localization QA Audit Card', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Local Browser Processing - Locale Files Never Leave Device | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`Source Keys: ${audit.totalSourceKeys} | Missing: ${audit.missingKeys.length} | Unused: ${audit.unusedTargetKeys.length}`, 32, 130);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`Placeholder Integrity Mismatches: ${audit.placeholderIssues.length}`, 32, 170);
    ctx.fillText(`ICU MessageFormat / Plural Errors: ${icuFailures.length}`, 32, 206);
    ctx.fillText(`Format Conversion Ready: ${inFmt.toUpperCase()} -> ${outFmt.toUpperCase()}`, 32, 242);

    const a = document.createElement('a');
    a.download = 'i18n-qa-audit.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div data-testid="i18n-suite-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">i18n Converter, Placeholder Auditor &amp; ICU Validator</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Local Browser Processing - JSON, PO, XLIFF 2.0, ARB, .strings &amp; CSV (Files Never Leave Device)
          </p>
        </div>
        <label class="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold cursor-pointer">
          Upload Locale File
          <input type="file" accept=".json,.po,.xliff,.xlf,.arb,.strings,.csv" onChange={handleFileUpload} class="hidden" />
        </label>
      </div>

      {/* Tabs */}
      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['convert', '1. Format Converter & Sorter'],
            ['audit', '2. Missing Keys & Placeholders'],
            ['icu', '3. ICU Plural Validator'],
            ['preview', '4. RTL & Text Expansion'],
          ] as Array<[I18nTab, string]>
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
        {tab === 'convert' && (
          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-3 text-xs">
              <label class="font-bold text-slate-700">
                Input:
                <select
                  value={inFmt}
                  onChange={(e) => setInFmt((e.target as HTMLSelectElement).value as I18nFormat)}
                  class="ml-2 rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value="json">JSON</option>
                  <option value="po">GNU PO (.po)</option>
                  <option value="xliff">XLIFF 2.0 (.xliff)</option>
                  <option value="arb">Flutter ARB (.arb)</option>
                  <option value="strings">Apple .strings</option>
                  <option value="csv">CSV</option>
                </select>
              </label>
              <label class="font-bold text-slate-700">
                Output:
                <select
                  value={outFmt}
                  onChange={(e) => setOutFmt((e.target as HTMLSelectElement).value as I18nFormat)}
                  class="ml-2 rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value="xliff">XLIFF 2.0 (.xliff)</option>
                  <option value="po">GNU PO (.po)</option>
                  <option value="json">JSON (Sorted)</option>
                  <option value="arb">Flutter ARB (.arb)</option>
                  <option value="strings">Apple .strings</option>
                  <option value="csv">CSV (UTF-8 BOM)</option>
                </select>
              </label>
              {outFmt === 'json' && (
                <label class="flex items-center gap-1.5 font-semibold">
                  <input type="checkbox" checked={nestedJson} onChange={(e) => setNestedJson((e.target as HTMLInputElement).checked)} />
                  Nested JSON (unchecked = Flat)
                </label>
              )}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                value={sourceText}
                onInput={(e) => setSourceText((e.target as HTMLTextAreaElement).value)}
                rows={8}
                class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
                aria-label="Source locale content"
              />
              <textarea
                readOnly
                value={convertedOutput}
                rows={8}
                class="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs"
                aria-label="Converted locale output"
              />
            </div>

            {!parseError && (
              <button
                type="button"
                onClick={downloadOutput}
                class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
              >
                Download Converted .{outFmt}
              </button>
            )}
          </div>
        )}

        {tab === 'audit' && (
          <div class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div class="text-xs font-bold text-slate-700 mb-1">Source Locale (en.json)</div>
                <textarea
                  value={sourceText}
                  onInput={(e) => setSourceText((e.target as HTMLTextAreaElement).value)}
                  rows={6}
                  class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
                />
              </div>
              <div>
                <div class="text-xs font-bold text-slate-700 mb-1">Target Locale (de.json / es.json)</div>
                <textarea
                  value={targetText}
                  onInput={(e) => setTargetText((e.target as HTMLTextAreaElement).value)}
                  rows={6}
                  class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
                />
              </div>
            </div>

            <div data-testid="i18n-audit-stats" class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Missing Keys</div>
                <div class="text-lg font-black text-rose-600">{audit.missingKeys.length}</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Placeholder Errors</div>
                <div class="text-lg font-black text-amber-700">{audit.placeholderIssues.length}</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Untranslated</div>
                <div class="text-lg font-black text-indigo-700">{audit.untranslatedKeys.length}</div>
              </div>
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div class="font-bold text-slate-500">Unused Keys</div>
                <div class="text-lg font-black text-slate-800">{audit.unusedTargetKeys.length}</div>
              </div>
            </div>

            {audit.placeholderIssues.length > 0 && (
              <div class="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs space-y-1.5">
                <div class="font-bold text-amber-900">Placeholder Integrity Warnings:</div>
                {audit.placeholderIssues.map((iss) => (
                  <div key={iss.key} class="font-mono text-amber-900">
                    <strong>{iss.key}</strong>: missing [{iss.missingInTarget.join(', ') || 'none'}] | extra [
                    {iss.extraInTarget.join(', ') || 'none'}]
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'icu' && (
          <div class="space-y-3 text-xs">
            <div data-testid="i18n-icu-summary" class="font-bold text-slate-800">
              Checked {icuChecks.length} keys: {icuFailures.length} ICU syntax error(s) detected.
            </div>
            <div class="space-y-2">
              {icuChecks.map((c) => (
                <div
                  key={c.key}
                  class={`p-3 rounded-xl border ${
                    c.valid ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'
                  }`}
                >
                  <div class="font-mono font-bold">
                    {c.key} - {c.valid ? 'VALID ICU' : 'ICU ERROR'}
                  </div>
                  {c.errors.length > 0 && <div class="mt-1">{c.errors.join(' ')}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'preview' && (
          <div class="space-y-4 text-xs">
            <div class="flex flex-wrap items-center gap-4">
              <label class="font-bold text-slate-700">
                Pseudo-Expansion (+{expansionPct}% e.g. German/Finnish):
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={expansionPct}
                  onInput={(e) => setExpansionPct(Number((e.target as HTMLInputElement).value))}
                  class="ml-2"
                />
              </label>
              <label class="flex items-center gap-2 font-bold text-slate-700">
                <input type="checkbox" checked={rtlPreview} onChange={(e) => setRtlPreview((e.target as HTMLInputElement).checked)} />
                RTL Direction (Arabic / Hebrew)
              </label>
            </div>
            <div
              dir={rtlPreview ? 'rtl' : 'ltr'}
              class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2"
            >
              {Object.entries(sourceFlat)
                .slice(0, 6)
                .map(([k, v]) => {
                  const extra = Math.round((v.length * expansionPct) / 100);
                  const simulated = extra > 0 ? `${v} ${'x'.repeat(Math.min(extra, 40))}` : v;
                  return (
                    <div key={k} class="flex items-center justify-between gap-3 bg-white p-2.5 rounded-lg border border-slate-200">
                      <span class="font-mono text-[11px] text-slate-500">{k}</span>
                      <span class="px-3 py-1 rounded-md bg-indigo-600 text-white font-semibold max-w-[220px] truncate">
                        {simulated}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {parseError && (
          <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
            {parseError}
          </div>
        )}

        {/* Export & Share */}
        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleExportAuditPng}
            class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
          >
            Export Audit Card (PNG)
          </button>
          <button
            type="button"
            onClick={handleCopyShareLink}
            class="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Copy Shareable Preset Link
          </button>
          {copyMsg && <span class="text-xs font-semibold text-emerald-700">{copyMsg}</span>}
        </div>

        {!parseError && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need CI/CD PR Locale Checks, Batch Multi-Language Validation, or Team Access?</strong>{' '}
              Join the early B2B Pro waitlist.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20i18n%20Localization%20Fixer%20Suite"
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
