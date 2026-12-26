import { useState, useEffect } from 'preact/hooks';
import {
  detectInvisibleChars,
  stripInvisibleChars,
  normalizeSmartPunctuation,
  formatAiToCleanDocs,
  repairLlmJson,
  diffPromptLines,
} from './logic';

interface Props {
  initialPreset?: string;
  initialTab?: AiTab;
}

type AiTab = 'docs' | 'invisible' | 'quotes' | 'json' | 'diff';

const SAMPLE_AI_TEXT = `## Executive Summary\n- **Privacy first**: All processing runs locally\u200B in browser memory.\n- **Clean paste** \u2014 it\u2019s ready for Word & Google Docs\u2026`;
const SAMPLE_BROKEN_JSON = "```json\n{\n  status: 'ok',\n  note: \"It's working: https://example.com\",\n  tags: ['b2b', 'local',],\n}\n```";
const SAMPLE_PROMPT_A = 'You are a concise technical editor.\nReturn JSON with summary and bullets.';
const SAMPLE_PROMPT_B = 'You are a concise technical editor.\nReturn strict RFC 8259 JSON with summary, bullets, and risk_score.';

const PRESET_TABS: Record<string, AiTab> = {
  'ai-text-to-clean-word-docs': 'docs',
  'invisible-zero-width-character-remover': 'invisible',
  'broken-llm-json-fixer': 'json',
  'em-dash-smart-quotes-normalizer': 'quotes',
};

export default function AiCleanerIsland({ initialPreset, initialTab }: Props) {
  const [tab, setTab] = useState<AiTab>(
    initialTab || (initialPreset && PRESET_TABS[initialPreset]) || 'docs'
  );
  const [textInput, setTextInput] = useState(SAMPLE_AI_TEXT);
  const [jsonInput, setJsonInput] = useState(SAMPLE_BROKEN_JSON);
  const [promptA, setPromptA] = useState(SAMPLE_PROMPT_A);
  const [promptB, setPromptB] = useState(SAMPLE_PROMPT_B);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) setTab(PRESET_TABS[p]);
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      detectInvisibleChars,
      stripInvisibleChars,
      normalizeSmartPunctuation,
      formatAiToCleanDocs,
      repairLlmJson,
      diffPromptLines,
    };
  }, [initialPreset]);

  const docsOut = formatAiToCleanDocs(textInput);
  const invOut = detectInvisibleChars(textInput);
  const punctOut = normalizeSmartPunctuation(stripInvisibleChars(textInput));
  const jsonOut = repairLlmJson(jsonInput);
  const diffOut = diffPromptLines(promptA, promptB);

  const showStatus = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 2600);
  };

  // Guardrail #2: ClipboardItem rich text with graceful writeText fallback
  const handleCopyRichText = async () => {
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const htmlBlob = new Blob([docsOut.safeHtml], { type: 'text/html' });
        const textBlob = new Blob([docsOut.plainText], { type: 'text/plain' });
        await navigator.clipboard.write([
          new ClipboardItem({ 'text/html': htmlBlob, 'text/plain': textBlob }),
        ]);
        showStatus('Copied clean rich text for Word / Google Docs');
        return;
      }
      throw new Error('ClipboardItem unavailable');
    } catch {
      try {
        await navigator.clipboard?.writeText(docsOut.plainText);
        showStatus('Rich clipboard unavailable — copied clean plain text instead');
      } catch {
        showStatus('Clipboard permission denied; copy from output box');
      }
    }
  };

  const handleCopyPlain = async (val: string, label: string) => {
    try {
      await navigator.clipboard?.writeText(val);
      showStatus(label);
    } catch {
      showStatus('Copy failed; select output manually');
    }
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const map: Record<AiTab, string> = {
      docs: 'ai-text-to-clean-word-docs',
      invisible: 'invisible-zero-width-character-remover',
      quotes: 'em-dash-smart-quotes-normalizer',
      json: 'broken-llm-json-fixer',
      diff: 'ai-text-to-clean-word-docs',
    };
    const url = `${window.location.origin}/tool/ai_text_prompt_cleaner_suite?preset=${map[tab]}`;
    handleCopyPlain(url, 'Share link copied');
  };

  const handleExportAuditPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 340;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 760, 340);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('Toolkit Gen - AI Output & JSON Cleaner Audit Card', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Local Browser Processing - Prompts Never Leave Device | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`Invisible Chars Found: ${invOut.total} | Smart Punctuation Normalized: ${punctOut.replacements}`, 32, 132);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`LLM JSON Repair Status: ${jsonOut.valid ? 'VALID RFC 8259 JSON' : 'SYNTAX ERROR'}`, 32, 170);
    ctx.fillText(`Fixes Applied: ${jsonOut.fixes.length}`, 32, 204);

    const a = document.createElement('a');
    a.download = 'ai-cleaner-audit.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const hasError = tab === 'json' && !jsonOut.valid;

  return (
    <div data-testid="ai-cleaner-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">AI Output Cleaner, Zero-Width Stripper &amp; LLM JSON Fixer</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Local Browser Processing - Clean Word/Docs Paste, Unicode Audit &amp; String-Aware JSON Repair
          </p>
        </div>
        <span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-bold border border-emerald-400/40">
          Offline Safe
        </span>
      </div>

      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['docs', '1. Clean Word / Docs'],
            ['invisible', '2. Zero-Width Detector'],
            ['quotes', '3. Smart Quotes / Dash'],
            ['json', '4. Broken LLM JSON Fix'],
            ['diff', '5. Prompt Diff'],
          ] as Array<[AiTab, string]>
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
        {(tab === 'docs' || tab === 'invisible' || tab === 'quotes') && (
          <textarea
            value={textInput}
            onInput={(e) => setTextInput((e.target as HTMLTextAreaElement).value)}
            rows={5}
            class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
            aria-label="AI text input"
          />
        )}

        {tab === 'docs' && (
          <div class="space-y-3 text-xs">
            <div class="flex flex-wrap gap-2">
              <button type="button" onClick={handleCopyRichText} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                Copy Clean Rich Text (Word / Docs)
              </button>
              <button type="button" onClick={() => handleCopyPlain(docsOut.plainText, 'Copied clean plain text')} class="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold">
                Copy Plain Text
              </button>
            </div>
            <pre data-testid="ai-docs-output" class="rounded-xl border border-slate-200 bg-slate-50 p-3 font-sans whitespace-pre-wrap text-slate-800">
              {docsOut.plainText}
            </pre>
          </div>
        )}

        {tab === 'invisible' && (
          <div class="space-y-3 text-xs">
            <div data-testid="invisible-char-stats" class="font-bold text-slate-900">
              Detected {invOut.total} hidden/zero-width character(s).
            </div>
            {invOut.findings.length > 0 && (
              <div class="flex flex-wrap gap-2">
                {invOut.findings.map((f) => (
                  <span key={f.codePoint} class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-mono font-bold">
                    {f.codePoint} ({f.name}): {f.count}
                  </span>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setTextInput(stripInvisibleChars(textInput));
                showStatus('Stripped all invisible characters');
              }}
              class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
            >
              Strip All Invisible Characters
            </button>
          </div>
        )}

        {tab === 'quotes' && (
          <div class="space-y-3 text-xs">
            <div class="font-bold text-slate-800">Normalized {punctOut.replacements} smart-quote / em-dash character(s).</div>
            <pre class="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono whitespace-pre-wrap">{punctOut.text}</pre>
            <button type="button" onClick={() => handleCopyPlain(punctOut.text, 'Copied ASCII-safe text')} class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold">
              Copy ASCII-Safe Text
            </button>
          </div>
        )}

        {tab === 'json' && (
          <div class="space-y-4 text-xs">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea value={jsonInput} onInput={(e) => setJsonInput((e.target as HTMLTextAreaElement).value)} rows={7} class="w-full rounded-xl border border-slate-300 p-3 font-mono" aria-label="Broken LLM JSON input" />
              <pre data-testid="repaired-json-output" class="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono overflow-x-auto whitespace-pre-wrap">
                {jsonOut.repaired}
              </pre>
            </div>
            {jsonOut.valid ? (
              <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <span><strong>Valid RFC 8259 JSON</strong> ({jsonOut.fixes.join(' ') || 'Already valid'})</span>
                <button type="button" onClick={() => handleCopyPlain(jsonOut.repaired, 'Copied repaired JSON')} class="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold">
                  Copy Clean JSON
                </button>
              </div>
            ) : (
              <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold">{jsonOut.error}</div>
            )}
          </div>
        )}

        {tab === 'diff' && (
          <div class="space-y-4 text-xs">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea value={promptA} onInput={(e) => setPromptA((e.target as HTMLTextAreaElement).value)} rows={4} class="w-full rounded-xl border border-slate-300 p-3 font-mono" aria-label="Prompt version A" />
              <textarea value={promptB} onInput={(e) => setPromptB((e.target as HTMLTextAreaElement).value)} rows={4} class="w-full rounded-xl border border-slate-300 p-3 font-mono" aria-label="Prompt version B" />
            </div>
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono space-y-1">
              {diffOut.map((d, idx) => (
                <div
                  key={idx}
                  class={
                    d.type === 'added'
                      ? 'bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded'
                      : d.type === 'removed'
                        ? 'bg-rose-100 text-rose-900 px-2 py-0.5 rounded'
                        : 'text-slate-700 px-2 py-0.5'
                  }
                >
                  {d.type === 'added' ? '+ ' : d.type === 'removed' ? '- ' : '  '}
                  {d.text}
                </div>
              ))}
            </div>
          </div>
        )}

        <div class="text-xs text-slate-600">
          Need PII/API-key redaction or LLM token cost comparisons? Open{' '}
          <a href="/tool/env_secret_scrubber" class="text-indigo-700 font-bold underline">.env Secret Scrubber</a> or{' '}
          <a href="/tool/ai_api_cost_comparator" class="text-indigo-700 font-bold underline">AI API Cost Comparator</a>.
        </div>

        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={handleExportAuditPng} class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800">
            Export Audit Card (PNG)
          </button>
          <button type="button" onClick={handleCopyShareLink} class="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50">
            Copy Shareable Preset Link
          </button>
          {statusMsg && <span class="text-xs font-semibold text-emerald-700">{statusMsg}</span>}
        </div>

        {!hasError && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need Team Prompt Version Control, Batch JSON Validation, or Saved Rules?</strong>{' '}
              Join the early B2B Pro waitlist.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20AI%20Text%20Prompt%20Cleaner%20Suite"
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
