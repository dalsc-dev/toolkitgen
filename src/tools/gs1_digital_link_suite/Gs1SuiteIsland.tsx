import { useState, useEffect } from 'preact/hooks';
import {
  validateGtin,
  convertToGtin14,
  buildGs1DigitalLinkUri,
  decodeGs1DigitalLinkUri,
  calculateQrPrintDimensions,
} from './logic';
import { renderQrSvg } from './qr';

interface Props {
  initialPreset?: string;
  initialTab?: Gs1Tab;
}

type Gs1Tab = 'builder' | 'validator' | 'decoder' | 'bulk';

const PRESET_TABS: Record<string, Gs1Tab> = {
  'gs1-digital-link-qr-generator': 'builder',
  'gtin-upc-ean-check-digit': 'validator',
  'upc-to-gtin14-converter': 'validator',
  'gs1-ai-batch-expiry-encoder': 'builder',
};

const SAMPLE_BULK = `gtin,batch,serial,expiry
9506000134352,LOT2026A,SN001,271231
036000291452,LOT2026B,SN002,280630`;

export default function Gs1SuiteIsland({ initialPreset, initialTab }: Props) {
  const [tab, setTab] = useState<Gs1Tab>(
    initialTab || (initialPreset && PRESET_TABS[initialPreset]) || 'builder'
  );
  const [domain, setDomain] = useState('https://id.gs1.org');
  const [gtin, setGtin] = useState('9506000134352');
  const [batchLot, setBatchLot] = useState('LOT2026A');
  const [serial, setSerial] = useState('SN0042');
  const [prodDate, setProdDate] = useState('260401');
  const [expiryDate, setExpiryDate] = useState('271231');
  const [indicator, setIndicator] = useState(1);
  const [xDimMm, setXDimMm] = useState(0.4);
  const [decodeInput, setDecodeInput] = useState('https://id.gs1.org/01/09506000134352/10/LOT2026A/21/SN0042?11=260401&17=271231');
  const [bulkCsv, setBulkCsv] = useState(SAMPLE_BULK);
  const [copyMsg, setCopyMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) setTab(PRESET_TABS[p]);
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      validateGtin,
      convertToGtin14,
      buildGs1DigitalLinkUri,
      decodeGs1DigitalLinkUri,
      renderQrSvg,
    };
  }, [initialPreset]);

  const gtinVal = validateGtin(gtin);
  let builtUri = '';
  let elementString = '';
  let qrSvg = '';
  let qrSize = 29;
  let qrVersion = 3;
  let buildError = '';

  try {
    const res = buildGs1DigitalLinkUri({ domain, gtin: gtinVal.corrected || gtin, batchLot, serial, prodDate, expiryDate });
    builtUri = res.uri;
    elementString = res.elementString;
    const qr = renderQrSvg(builtUri, 4);
    qrSvg = qr.svg;
    qrSize = qr.size;
    qrVersion = qr.version;
  } catch (e: any) {
    buildError = e?.message || 'Unable to build GS1 Digital Link QR';
  }

  const printDims = calculateQrPrintDimensions(xDimMm, qrSize);
  const gtin14Converted = gtinVal.corrected ? convertToGtin14(gtinVal.corrected, indicator) : null;
  const decoded = decodeGs1DigitalLinkUri(decodeInput);

  const bulkRows = bulkCsv
    .split(/\r?\n/)
    .slice(1)
    .map((l) => l.split(',').map((s) => s.trim()))
    .filter((cols) => cols[0])
    .slice(0, 20)
    .map((cols) => {
      try {
        const res = buildGs1DigitalLinkUri({
          domain,
          gtin: cols[0],
          batchLot: cols[1] || '',
          serial: cols[2] || '',
          expiryDate: cols[3] || '',
        });
        const qr = renderQrSvg(res.uri, 4);
        return { gtin: cols[0], uri: res.uri, svg: qr.svg, error: '' };
      } catch (e: any) {
        return { gtin: cols[0], uri: '', svg: '', error: e?.message || 'Invalid row' };
      }
    });

  const downloadSvg = (svg: string, filename: string) => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const presetKey = tab === 'validator' ? 'gtin-upc-ean-check-digit' : 'gs1-digital-link-qr-generator';
    const url = `${window.location.origin}/tool/gs1_digital_link_suite?preset=${presetKey}`;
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
    ctx.fillText('Toolkit Gen - GS1 Digital Link & GTIN Audit Card', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Local Browser Generator - GS1 Sunrise 2027 Ready | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`GTIN (${gtinVal.format}): ${gtinVal.corrected || gtin} (${gtinVal.valid ? 'VALID' : 'FIXED'})`, 32, 130);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '14px monospace';
    ctx.fillText(`URI: ${builtUri.slice(0, 72)}`, 32, 170);
    ctx.fillText(`AI String: ${elementString.slice(0, 68)}`, 32, 204);
    ctx.fillText(
      `QR V${qrVersion} (${qrSize}x${qrSize}) @ ${xDimMm} mm X-dim -> ${printDims.totalWidthWithQuietZoneMm} mm total width`,
      32,
      238
    );

    const a = document.createElement('a');
    a.download = 'gs1-digital-link-audit.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div data-testid="gs1-suite-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">GS1 Digital Link QR, GTIN Validator &amp; AI Encoder</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Local Browser Processing - Sunrise 2027 GS1 URI, Check Digits, GTIN-14 &amp; Vector SVG QR
          </p>
        </div>
        <span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40">
          GS1 URI v1.2
        </span>
      </div>

      {/* Tabs */}
      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['builder', '1. Digital Link QR & AI'],
            ['validator', '2. GTIN Check-Digit & GTIN-14'],
            ['decoder', '3. GS1 URI Decoder'],
            ['bulk', '4. Bulk CSV -> SVG QR'],
          ] as Array<[Gs1Tab, string]>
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
        {tab === 'builder' && (
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-3 text-xs">
              <label class="block">
                <span class="font-bold text-slate-700">Resolver Domain</span>
                <input
                  type="text"
                  value={domain}
                  onInput={(e) => setDomain((e.target as HTMLInputElement).value)}
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
              </label>
              <label class="block">
                <span class="font-bold text-slate-700">GTIN / UPC / EAN (AI 01)</span>
                <input
                  type="text"
                  value={gtin}
                  onInput={(e) => setGtin((e.target as HTMLInputElement).value)}
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
              </label>
              <div class="grid grid-cols-2 gap-3">
                <label class="block">
                  <span class="font-bold text-slate-700">Batch / Lot (AI 10)</span>
                  <input
                    type="text"
                    value={batchLot}
                    onInput={(e) => setBatchLot((e.target as HTMLInputElement).value)}
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </label>
                <label class="block">
                  <span class="font-bold text-slate-700">Serial (AI 21)</span>
                  <input
                    type="text"
                    value={serial}
                    onInput={(e) => setSerial((e.target as HTMLInputElement).value)}
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </label>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <label class="block">
                  <span class="font-bold text-slate-700">Prod Date (AI 11 YYMMDD)</span>
                  <input
                    type="text"
                    value={prodDate}
                    onInput={(e) => setProdDate((e.target as HTMLInputElement).value)}
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </label>
                <label class="block">
                  <span class="font-bold text-slate-700">Expiry (AI 17 YYMMDD)</span>
                  <input
                    type="text"
                    value={expiryDate}
                    onInput={(e) => setExpiryDate((e.target as HTMLInputElement).value)}
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </label>
              </div>
              <label class="block">
                <span class="font-bold text-slate-700">Print X-Dimension (mm): {xDimMm.toFixed(2)} mm</span>
                <input
                  type="range"
                  min="0.25"
                  max="1.0"
                  step="0.05"
                  value={xDimMm}
                  onInput={(e) => setXDimMm(Number((e.target as HTMLInputElement).value))}
                  class="mt-1 w-full"
                />
              </label>
            </div>

            <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col items-center justify-between gap-3">
              {buildError ? (
                <div class="text-xs font-bold text-rose-700 p-4">{buildError}</div>
              ) : (
                <>
                  <div
                    data-testid="gs1-qr-preview"
                    class="w-48 h-48 bg-white p-2 rounded-xl border border-slate-200 shadow-xs"
                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                  />
                  <div data-testid="gs1-uri-output" class="w-full text-center font-mono text-[11px] text-slate-800 break-all bg-white p-2.5 rounded-lg border border-slate-200">
                    {builtUri}
                  </div>
                  <div class="text-[11px] text-slate-600 text-center">
                    QR V{qrVersion} ({qrSize}x{qrSize}) | Print: <strong>{printDims.symbolWidthMm} mm</strong> + 4X Quiet Zone (<strong>{printDims.quietZoneEachSideMm} mm</strong>/side) = <strong>{printDims.totalWidthWithQuietZoneMm} mm</strong> ({printDims.recommendedMinDpi} DPI min)
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSvg(qrSvg, `gs1-${gtinVal.gtin14 || 'qr'}.svg`)}
                    class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                  >
                    Download Vector SVG QR
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'validator' && (
          <div class="space-y-4 text-xs">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block">
                <span class="font-bold text-slate-700">Enter GTIN-8, UPC-A (12), EAN-13, or GTIN-14</span>
                <input
                  type="text"
                  value={gtin}
                  onInput={(e) => setGtin((e.target as HTMLInputElement).value)}
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </label>
              <label class="block">
                <span class="font-bold text-slate-700">Case / Pallet Indicator Digit (0 - 8)</span>
                <input
                  type="number"
                  min={0}
                  max={8}
                  value={indicator}
                  onInput={(e) => setIndicator(Number((e.target as HTMLInputElement).value))}
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </label>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <div class="text-slate-500 font-bold uppercase text-[10px]">Format &amp; Check Digit</div>
                <div class="text-sm font-black mt-1 text-slate-900">
                  {gtinVal.format} - {gtinVal.valid ? 'VALID' : 'INVALID'}
                </div>
                <div class="text-slate-600 mt-1">
                  Expected check digit: <strong>{gtinVal.expectedCheckDigit ?? '--'}</strong>
                </div>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <div class="text-slate-500 font-bold uppercase text-[10px]">Corrected GTIN</div>
                <div class="text-sm font-mono font-black mt-1 text-indigo-700">{gtinVal.corrected || '--'}</div>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <div class="text-slate-500 font-bold uppercase text-[10px]">GTIN-14 (Indicator {indicator})</div>
                <div class="text-sm font-mono font-black mt-1 text-emerald-700">{gtin14Converted || '--'}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'decoder' && (
          <div class="space-y-4 text-xs">
            <label class="block">
              <span class="font-bold text-slate-700">Paste GS1 Digital Link URI</span>
              <input
                type="text"
                value={decodeInput}
                onInput={(e) => setDecodeInput((e.target as HTMLInputElement).value)}
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
              />
            </label>
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 font-mono">
              <div>Status: <strong class={decoded.valid ? 'text-emerald-700' : 'text-rose-700'}>{decoded.valid ? 'VALID GS1 URI' : 'SYNTAX ERRORS'}</strong></div>
              <div>AI (01) GTIN-14: <strong>{decoded.gtin14 || '--'}</strong> ({decoded.gtinValid ? 'Check OK' : 'Check Failed'})</div>
              <div>AI (10) Batch/Lot: <strong>{decoded.batchLot || '--'}</strong></div>
              <div>AI (21) Serial: <strong>{decoded.serial || '--'}</strong></div>
              <div>AI (11) Prod Date: <strong>{decoded.prodDate || '--'}</strong> | AI (17) Expiry: <strong>{decoded.expiryDate || '--'}</strong></div>
              {decoded.errors.length > 0 && (
                <div class="text-rose-700 font-sans font-semibold pt-1">{decoded.errors.join(' ')}</div>
              )}
            </div>
          </div>
        )}

        {tab === 'bulk' && (
          <div class="space-y-4 text-xs">
            <label class="block font-bold text-slate-700">Paste Bulk CSV (gtin,batch,serial,expiry — up to 20 rows instant preview):</label>
            <textarea
              value={bulkCsv}
              onInput={(e) => setBulkCsv((e.target as HTMLTextAreaElement).value)}
              rows={4}
              class="w-full rounded-xl border border-slate-300 p-3 font-mono"
            />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bulkRows.map((row, idx) => (
                <div key={idx} class="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <div class="min-w-0">
                    <div class="font-mono font-bold text-slate-900">{row.gtin}</div>
                    <div class="font-mono text-[10px] text-slate-600 truncate">{row.error || row.uri}</div>
                  </div>
                  {row.svg && (
                    <button
                      type="button"
                      onClick={() => downloadSvg(row.svg, `gs1-${row.gtin}.svg`)}
                      class="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold shrink-0"
                    >
                      SVG
                    </button>
                  )}
                </div>
              ))}
            </div>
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

        {!buildError && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need Bulk 10,000-SKU GS1 Label ZIP Exports or Custom Resolver Rules?</strong>{' '}
              Request early access for packaging &amp; supply-chain teams.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20GS1%20Digital%20Link%20Suite"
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
