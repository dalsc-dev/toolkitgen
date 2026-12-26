import { useState, useEffect } from 'preact/hooks';
import {
  parseCsvRfc4180,
  serializeCsvRfc4180,
  cleanCsvRows,
  splitCsvAsync,
  diffCsvRows,
  flattenJsonToCsv,
} from './logic';

interface Props {
  initialPreset?: string;
  initialTab?: CsvTab;
}

type CsvTab = 'clean' | 'split' | 'diff' | 'json';

const SAMPLE_CSV = `Company,Contact Email,Phone,Invoice Date,Amount,Notes
"Acme, Corp",ALICE@ACME.TEST,(555) 123-4567,04/15/2026,"$1,250.50","Line 1
Line ""2"" note"
,,,,,
"Acme, Corp",alice@acme.test,5551234567,04/15/2026,"$1,250.50","Line 1
Line ""2"" note"
"Nordic GmbH",HANS@NORDIC.TEST,+49 30 12345678,2026/5/9,"1.234,56","Café & Über"`;

const SAMPLE_CSV_V2 = `Company,Contact Email,Phone,Invoice Date,Amount,Notes
"Acme, Corp",alice@acme.test,5551234567,2026-04-15,1250.50,Updated
"Delta LLC",ops@delta.test,+14155550199,2026-05-12,890.00,New account`;

const SAMPLE_JSON = JSON.stringify(
  [
    { id: 'INV-101', customer: { name: 'Acme, Corp', country: 'US' }, total: 1250.5, tags: ['b2b', 'q2'] },
    { id: 'INV-102', customer: { name: 'Nordic GmbH', country: 'DE' }, total: 1234.56, tags: ['eu', 'vat'] },
  ],
  null,
  2
);

const PRESET_TABS: Record<string, CsvTab> = {
  'csv-utf8-bom-excel-fixer': 'clean',
  'large-csv-splitter-online': 'split',
  'csv-deduplicator-cleaner': 'clean',
  'nested-json-to-csv-converter': 'json',
};

export default function CsvCleanerIsland({ initialPreset, initialTab }: Props) {
  const [tab, setTab] = useState<CsvTab>(
    initialTab || (initialPreset && PRESET_TABS[initialPreset]) || 'clean'
  );
  const [csvInput, setCsvInput] = useState(SAMPLE_CSV);
  const [diffInput, setDiffInput] = useState(SAMPLE_CSV_V2);
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [includeBom, setIncludeBom] = useState(true);
  const [removeBlankRows, setRemoveBlankRows] = useState(true);
  const [deduplicate, setDeduplicate] = useState(true);
  const [dedupeCol, setDedupeCol] = useState(-1);
  const [normalizeDates, setNormalizeDates] = useState(true);
  const [normalizeNumbers, setNormalizeNumbers] = useState(true);
  const [cleanContacts, setCleanContacts] = useState(true);
  const [rowsPerChunk, setRowsPerChunk] = useState(5000);
  const [chunks, setChunks] = useState<Array<{ filename: string; rowCount: number; content: string }>>([]);
  const [splitting, setSplitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copyMsg, setCopyMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) setTab(PRESET_TABS[p]);
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      parseCsvRfc4180,
      serializeCsvRfc4180,
      cleanCsvRows,
      diffCsvRows,
      flattenJsonToCsv,
    };
  }, [initialPreset]);

  const parsedRows = parseCsvRfc4180(csvInput);
  const cleaned = cleanCsvRows(parsedRows, {
    removeBlankRows,
    deduplicate,
    dedupeColumnIndex: dedupeCol,
    normalizeDates,
    normalizeNumbers,
    cleanEmailsPhones: cleanContacts,
    trimCells: true,
  });

  const diffResult = tab === 'diff' ? diffCsvRows(parsedRows, parseCsvRfc4180(diffInput)) : null;

  let jsonResult: { headers: string[]; rows: string[][]; csv: string } | null = null;
  let jsonError = '';
  if (tab === 'json') {
    try {
      jsonResult = flattenJsonToCsv(jsonInput, includeBom);
    } catch (e: any) {
      jsonError = e?.message || 'Invalid JSON input';
    }
  }

  const handleFileUpload = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      if (tab === 'json' || file.name.toLowerCase().endsWith('.json')) {
        setJsonInput(text);
        setTab('json');
      } else {
        setCsvInput(text);
      }
    };
    reader.onerror = () => setErrorMsg('Could not read file locally.');
    reader.readAsText(file);
  };

  const downloadBlob = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSplit = async () => {
    setSplitting(true);
    setErrorMsg('');
    try {
      const res = await splitCsvAsync(cleaned.headers, cleaned.rows, rowsPerChunk, includeBom);
      setChunks(res);
    } catch (e: any) {
      setErrorMsg(e?.message || 'Split failed');
    } finally {
      setSplitting(false);
    }
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const presetKey =
      tab === 'split'
        ? 'large-csv-splitter-online'
        : tab === 'json'
          ? 'nested-json-to-csv-converter'
          : 'csv-utf8-bom-excel-fixer';
    const url = `${window.location.origin}/tool/csv_data_cleaner_suite?preset=${presetKey}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopyMsg('Share link copied');
      setTimeout(() => setCopyMsg(''), 2200);
    });
  };

  const handleExportAuditPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 380;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 760, 380);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Toolkit Gen - CSV Data Cleaner Audit Card', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Local Browser Processing (Files Never Leave Device) | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`Input Rows: ${cleaned.originalRowCount}  ->  Clean Rows: ${cleaned.rows.length}`, 32, 132);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`Blank Rows Removed: ${cleaned.blankRowsRemoved} | Duplicates Removed: ${cleaned.duplicatesRemoved}`, 32, 172);
    ctx.fillText(`Dates Normalized: ${cleaned.datesNormalized} | Numbers Normalized: ${cleaned.numbersNormalized}`, 32, 206);
    ctx.fillText(`Contacts Cleaned: ${cleaned.contactsCleaned} | Excel UTF-8 BOM: ${includeBom ? 'Enabled' : 'Disabled'}`, 32, 240);

    const a = document.createElement('a');
    a.download = 'csv-cleaner-audit.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const hasError = Boolean(errorMsg || jsonError);

  return (
    <div data-testid="csv-cleaner-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">CSV Cleaner, Splitter &amp; UTF-8/BOM Fixer</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Local Browser Processing - Files Never Leave Your Device (RFC 4180 Quoted &amp; Multiline Safe)
          </p>
        </div>
        <label class="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold cursor-pointer">
          Drop / Upload CSV or JSON
          <input type="file" accept=".csv,.txt,.json" onChange={handleFileUpload} class="hidden" />
        </label>
      </div>

      {/* Tabs */}
      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['clean', '1. Clean & UTF-8 BOM'],
            ['split', '2. Large CSV Splitter'],
            ['diff', '3. CSV Diff Checker'],
            ['json', '4. Nested JSON -> CSV'],
          ] as Array<[CsvTab, string]>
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
        {tab === 'clean' && (
          <>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <label class="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <input type="checkbox" checked={includeBom} onChange={(e) => setIncludeBom((e.target as HTMLInputElement).checked)} />
                <span class="font-semibold">Excel UTF-8 BOM</span>
              </label>
              <label class="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <input type="checkbox" checked={removeBlankRows} onChange={(e) => setRemoveBlankRows((e.target as HTMLInputElement).checked)} />
                <span class="font-semibold">Remove Blank Rows</span>
              </label>
              <label class="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <input type="checkbox" checked={deduplicate} onChange={(e) => setDeduplicate((e.target as HTMLInputElement).checked)} />
                <span class="font-semibold">Deduplicate Rows</span>
              </label>
              <label class="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <input type="checkbox" checked={normalizeDates} onChange={(e) => setNormalizeDates((e.target as HTMLInputElement).checked)} />
                <span class="font-semibold">ISO Dates (YYYY-MM-DD)</span>
              </label>
              <label class="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <input type="checkbox" checked={normalizeNumbers} onChange={(e) => setNormalizeNumbers((e.target as HTMLInputElement).checked)} />
                <span class="font-semibold">Normalize Currency/EU</span>
              </label>
              <label class="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <input type="checkbox" checked={cleanContacts} onChange={(e) => setCleanContacts((e.target as HTMLInputElement).checked)} />
                <span class="font-semibold">Clean Emails &amp; Phones</span>
              </label>
            </div>

            {deduplicate && cleaned.headers.length > 0 && (
              <div class="flex items-center gap-3 text-xs">
                <label class="font-bold text-slate-700" for="csv-dedupe-col">Deduplicate by:</label>
                <select
                  id="csv-dedupe-col"
                  value={dedupeCol}
                  onChange={(e) => setDedupeCol(Number((e.target as HTMLSelectElement).value))}
                  class="rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value={-1}>Entire Row (Exact Match)</option>
                  {cleaned.headers.map((h, i) => (
                    <option key={i} value={i}>{h || `Column ${i + 1}`}</option>
                  ))}
                </select>
              </div>
            )}

            <textarea
              id="csv-input-area"
              value={csvInput}
              onInput={(e) => setCsvInput((e.target as HTMLTextAreaElement).value)}
              rows={6}
              class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs text-slate-800"
              aria-label="Raw CSV input"
            />

            <div data-testid="csv-stats" class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div class="rounded-xl border border-slate-200 p-3 bg-slate-50">
                <div class="text-[11px] font-bold uppercase text-slate-500">Clean Rows</div>
                <div class="text-lg font-black text-slate-900">{cleaned.rows.length}</div>
              </div>
              <div class="rounded-xl border border-slate-200 p-3 bg-slate-50">
                <div class="text-[11px] font-bold uppercase text-slate-500">Removed (Blank/Dup)</div>
                <div class="text-lg font-black text-rose-600">
                  {cleaned.blankRowsRemoved + cleaned.duplicatesRemoved}
                </div>
              </div>
              <div class="rounded-xl border border-slate-200 p-3 bg-slate-50">
                <div class="text-[11px] font-bold uppercase text-slate-500">Dates &amp; Numbers</div>
                <div class="text-lg font-black text-indigo-700">
                  {cleaned.datesNormalized + cleaned.numbersNormalized}
                </div>
              </div>
              <div class="rounded-xl border border-slate-200 p-3 bg-slate-50">
                <div class="text-[11px] font-bold uppercase text-slate-500">Contacts Cleaned</div>
                <div class="text-lg font-black text-emerald-700">{cleaned.contactsCleaned}</div>
              </div>
            </div>

            <div class="overflow-x-auto rounded-xl border border-slate-200">
              <table class="min-w-full text-left text-xs">
                <thead class="bg-slate-900 text-white">
                  <tr>
                    {cleaned.headers.map((h, i) => (
                      <th key={i} class="px-3 py-2 font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  {cleaned.rows.slice(0, 8).map((r, idx) => (
                    <tr key={idx}>
                      {r.map((c, j) => (
                        <td key={j} class="px-3 py-2 font-mono text-slate-700 whitespace-pre-wrap">{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                id="btn-csv-download"
                onClick={() =>
                  downloadBlob(
                    serializeCsvRfc4180([cleaned.headers, ...cleaned.rows], includeBom),
                    'cleaned-utf8.csv'
                  )
                }
                class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
              >
                Download Clean CSV ({includeBom ? 'UTF-8 BOM' : 'UTF-8'})
              </button>
            </div>
          </>
        )}

        {tab === 'split' && (
          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-3 text-xs">
              <label class="font-bold text-slate-700" for="csv-chunk-size">Rows per split file:</label>
              <input
                id="csv-chunk-size"
                type="number"
                min={1}
                value={rowsPerChunk}
                onInput={(e) => setRowsPerChunk(Math.max(1, Number((e.target as HTMLInputElement).value)))}
                class="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
              />
              <button
                type="button"
                id="btn-csv-split"
                disabled={splitting}
                onClick={handleSplit}
                class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
              >
                {splitting ? 'Splitting...' : `Split ${cleaned.rows.length} Rows Async`}
              </button>
            </div>
            {chunks.length > 0 && (
              <div class="space-y-2">
                {chunks.map((c) => (
                  <div key={c.filename} class="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs">
                    <span class="font-mono font-bold text-slate-800">{c.filename} ({c.rowCount} rows)</span>
                    <button
                      type="button"
                      onClick={() => downloadBlob(c.content, c.filename)}
                      class="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold"
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'diff' && diffResult && (
          <div class="space-y-4">
            <label class="block text-xs font-bold text-slate-700">Updated CSV (compared against Base CSV in Tab 1):</label>
            <textarea
              value={diffInput}
              onInput={(e) => setDiffInput((e.target as HTMLTextAreaElement).value)}
              rows={5}
              class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
            />
            <div class="grid grid-cols-3 gap-3 text-center text-xs">
              <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div class="font-bold text-emerald-800">Added Rows</div>
                <div class="text-lg font-black text-emerald-900">{diffResult.added.length}</div>
              </div>
              <div class="p-3 rounded-xl bg-rose-50 border border-rose-200">
                <div class="font-bold text-rose-800">Removed Rows</div>
                <div class="text-lg font-black text-rose-900">{diffResult.removed.length}</div>
              </div>
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div class="font-bold text-slate-700">Unchanged</div>
                <div class="text-lg font-black text-slate-900">{diffResult.unchangedCount}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'json' && (
          <div class="space-y-4">
            <textarea
              value={jsonInput}
              onInput={(e) => setJsonInput((e.target as HTMLTextAreaElement).value)}
              rows={6}
              class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
              aria-label="Nested JSON input"
            />
            {jsonError ? (
              <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
                {jsonError}
              </div>
            ) : (
              jsonResult && (
                <div class="space-y-3">
                  <div class="text-xs font-semibold text-slate-700">
                    Flattened {jsonResult.rows.length} objects across {jsonResult.headers.length} columns ({jsonResult.headers.join(', ')}).
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(jsonResult!.csv, 'flattened-json.csv')}
                    class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                  >
                    Download Flattened CSV
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {errorMsg && (
          <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Export & Share Bar */}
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

        {/* AdSense-safe B2B Pro Waitlist CTA (hidden on error states) */}
        {!hasError && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need Saved Cleaning Recipes, Batch Automation, or Team Access?</strong>{' '}
              Tell us your CSV workflow to join the early B2B Pro waitlist.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20CSV%20Data%20Cleaner%20Suite"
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
