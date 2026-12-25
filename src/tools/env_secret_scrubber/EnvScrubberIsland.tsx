import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  SCRUBBER_SAMPLES,
  scrubText,
  unmaskText,
  type ScrubberPresetId,
} from './logic';

const SESSION_MAP_KEY = 'tg_env_scrubber_optin_map_v1';

interface Props {
  initialPreset?: ScrubberPresetId;
}

function resolveInitialPreset(propPreset?: ScrubberPresetId): ScrubberPresetId {
  if (propPreset && propPreset in SCRUBBER_SAMPLES) return propPreset;
  if (typeof window !== 'undefined') {
    const winPreset = (window as any).__TG_INITIAL_PRESET__?.preset;
    if (winPreset && winPreset in SCRUBBER_SAMPLES) return winPreset;
    const qp = new URLSearchParams(window.location.search).get('preset');
    if (qp && qp in SCRUBBER_SAMPLES) return qp as ScrubberPresetId;
  }
  return 'dotenv';
}

export default function EnvScrubberIsland({ initialPreset }: Props) {
  const [preset, setPreset] = useState<ScrubberPresetId>(() => resolveInitialPreset(initialPreset));
  const [input, setInput] = useState<string>(() => SCRUBBER_SAMPLES[resolveInitialPreset(initialPreset)].sample);
  const [scrubEmails, setScrubEmails] = useState(true);
  const [scrubIps, setScrubIps] = useState(true);
  const [scrubGeneric, setScrubGeneric] = useState(true);
  const [persistOptIn, setPersistOptIn] = useState(false);
  const [aiReply, setAiReply] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'scrub' | 'diff' | 'unmask'>('scrub');

  const result = useMemo(
    () =>
      scrubText(input, {
        scrubEmails,
        scrubIps,
        scrubGenericAssignments: scrubGeneric,
        skipLoopbackIps: true,
      }),
    [input, scrubEmails, scrubIps, scrubGeneric]
  );

  const unmasked = useMemo(
    () => unmaskText(aiReply, result.placeholderToSecret),
    [aiReply, result.placeholderToSecret]
  );

  // Never persist map unless the user explicitly opts in
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (persistOptIn) {
        const entries = Array.from(result.placeholderToSecret.entries());
        sessionStorage.setItem(SESSION_MAP_KEY, JSON.stringify(entries));
      } else {
        sessionStorage.removeItem(SESSION_MAP_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [persistOptIn, result.placeholderToSecret]);

  // Notify post-result support card only on successful scrub with user interaction
  const notifySuccess = () => {
    if (typeof window !== 'undefined' && result.scrubbed.trim().length > 0) {
      window.dispatchEvent(
        new CustomEvent('tg:tool-result', {
          detail: { toolId: 'env_secret_scrubber', ok: true },
        })
      );
    }
  };

  const handlePresetChange = (next: ScrubberPresetId) => {
    setPreset(next);
    setInput(SCRUBBER_SAMPLES[next].sample);
    setAiReply('');
  };

  const handleCopy = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      notifySuccess();
      setTimeout(() => setCopiedKey(null), 1800);
    });
  };

  const handleDownload = () => {
    if (!result.scrubbed) return;
    const blob = new Blob([result.scrubbed], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scrubbed-${preset}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    notifySuccess();
  };

  return (
    <div class="space-y-6" data-testid="env-scrubber-root">
      {/* Honest heuristic notice */}
      <div
        role="note"
        class="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2"
      >
        <p class="m-0 font-semibold">
          Heuristic scanner: may miss secrets; review before pasting into AI chats, issues, or tickets.
        </p>
        <span class="text-[11px] font-mono text-amber-800">
          In-memory map only (0 network requests)
        </span>
      </div>

      {/* Preset selector + detection toggles */}
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sample format presets">
          {(Object.keys(SCRUBBER_SAMPLES) as ScrubberPresetId[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePresetChange(key)}
              class={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                preset === key
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              {SCRUBBER_SAMPLES[key].label}
            </button>
          ))}
        </div>

        <div class="flex flex-wrap items-center gap-3 text-xs text-slate-700">
          <label class="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={scrubGeneric}
              onChange={(e) => setScrubGeneric((e.target as HTMLInputElement).checked)}
              class="rounded border-slate-300"
            />
            <span>Generic keys</span>
          </label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={scrubEmails}
              onChange={(e) => setScrubEmails((e.target as HTMLInputElement).checked)}
              class="rounded border-slate-300"
            />
            <span>Emails</span>
          </label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={scrubIps}
              onChange={(e) => setScrubIps((e.target as HTMLInputElement).checked)}
              class="rounded border-slate-300"
            />
            <span>IPv4 addresses</span>
          </label>
        </div>
      </div>

      {/* Mode tabs */}
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div class="flex items-center gap-2" role="tablist" aria-label="Scrubber views">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'scrub'}
            onClick={() => setActiveTab('scrub')}
            class={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'scrub'
                ? 'bg-[#C44322] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            1. Scrub Input
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'diff'}
            onClick={() => {
              setActiveTab('diff');
              notifySuccess();
            }}
            class={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'diff'
                ? 'bg-[#C44322] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            2. Replacement Diff ({result.diffLines.length} lines)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'unmask'}
            onClick={() => setActiveTab('unmask')}
            class={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'unmask'
                ? 'bg-[#C44322] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            3. Unmask AI Reply
          </button>
        </div>

        <div class="text-xs font-mono text-slate-600" data-testid="scrub-summary">
          {result.replacements.length} unique / {result.totalMatches} replaced
        </div>
      </div>

      {activeTab === 'scrub' && (
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label for="env-scrubber-input" class="text-xs font-bold uppercase tracking-wider text-slate-600">
                Raw Input (.env, log, stack trace, YAML)
              </label>
              <button
                type="button"
                onClick={() => setInput('')}
                class="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Clear
              </button>
            </div>
            <textarea
              id="env-scrubber-input"
              value={input}
              onInput={(e) => {
                setInput((e.target as HTMLTextAreaElement).value);
                notifySuccess();
              }}
              rows={13}
              spellcheck={false}
              placeholder="Paste .env files, stack traces, YAML, or logs here..."
              class="w-full rounded-2xl border border-slate-300 bg-slate-50 p-3.5 font-mono text-xs text-slate-900 focus:border-[#C44322] focus:bg-white focus:outline-none"
            />
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label for="env-scrubber-output" class="text-xs font-bold uppercase tracking-wider text-slate-600">
                Scrubbed Output (Deterministic Placeholders)
              </label>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(result.scrubbed, 'scrubbed')}
                  class="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                >
                  {copiedKey === 'scrubbed' ? 'Copied' : 'Copy Scrubbed'}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  class="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition-colors"
                >
                  Download .txt
                </button>
              </div>
            </div>
            <textarea
              id="env-scrubber-output"
              readOnly
              value={result.scrubbed}
              rows={13}
              spellcheck={false}
              class="w-full rounded-2xl border border-slate-300 bg-slate-900 p-3.5 font-mono text-xs text-emerald-300 focus:outline-none"
            />
          </div>
        </div>
      )}

      {activeTab === 'diff' && (
        <div class="space-y-4">
          {result.diffLines.length === 0 ? (
            <p class="text-sm text-slate-600 bg-slate-50 rounded-2xl border border-slate-200 p-4 m-0">
              No secret patterns matched the current input. Review manually before sharing.
            </p>
          ) : (
            <div class="space-y-2.5 max-h-96 overflow-y-auto pr-1" data-testid="scrub-diff-list">
              {result.diffLines.map((d) => (
                <div key={d.lineNumber} class="rounded-xl border border-slate-200 overflow-hidden font-mono text-xs">
                  <div class="bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600 flex items-center justify-between">
                    <span>Line {d.lineNumber}</span>
                    <span>{d.placeholders.join(', ')}</span>
                  </div>
                  <div class="bg-rose-50 text-rose-900 px-3 py-1.5 overflow-x-auto whitespace-pre">
                    - {d.before}
                  </div>
                  <div class="bg-emerald-50 text-emerald-900 px-3 py-1.5 overflow-x-auto whitespace-pre">
                    + {d.after}
                  </div>
                </div>
              ))}
            </div>
          )}

          {result.replacements.length > 0 && (
            <div class="overflow-x-auto rounded-2xl border border-slate-200">
              <table class="min-w-full text-left text-xs">
                <thead class="bg-slate-900 text-white uppercase text-[10px] tracking-wider">
                  <tr>
                    <th class="px-4 py-2.5">Placeholder</th>
                    <th class="px-4 py-2.5">Category</th>
                    <th class="px-4 py-2.5">Masked Value</th>
                    <th class="px-4 py-2.5">Matches</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 bg-white">
                  {result.replacements.map((r) => (
                    <tr key={r.placeholder}>
                      <td class="px-4 py-2 font-mono font-bold text-slate-900">{r.placeholder}</td>
                      <td class="px-4 py-2 text-slate-700">{r.category}</td>
                      <td class="px-4 py-2 font-mono text-slate-500">{r.maskedPreview}</td>
                      <td class="px-4 py-2 font-mono text-slate-700">{r.occurrences}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'unmask' && (
        <div class="space-y-4">
          <p class="text-xs text-slate-600 m-0">
            Paste an AI reply containing placeholders like <code class="font-mono">&lt;DB_URL_1&gt;</code> to restore the original values locally in memory.
          </p>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label for="env-scrubber-reply" class="text-xs font-bold uppercase tracking-wider text-slate-600">
                AI Reply (With Placeholders)
              </label>
              <textarea
                id="env-scrubber-reply"
                value={aiReply}
                onInput={(e) => setAiReply((e.target as HTMLTextAreaElement).value)}
                rows={8}
                spellcheck={false}
                placeholder="Paste the assistant's reply containing <OPENAI_KEY_1>, <DB_URL_1>, etc."
                class="w-full rounded-2xl border border-slate-300 bg-slate-50 p-3.5 font-mono text-xs text-slate-900 focus:border-[#C44322] focus:bg-white focus:outline-none"
              />
            </div>
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label for="env-scrubber-restored" class="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Restored Output ({unmasked.restoredCount} restored)
                </label>
                <button
                  type="button"
                  onClick={() => handleCopy(unmasked.unmasked, 'unmasked')}
                  class="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                >
                  {copiedKey === 'unmasked' ? 'Copied' : 'Copy Restored'}
                </button>
              </div>
              <textarea
                id="env-scrubber-restored"
                readOnly
                value={unmasked.unmasked}
                rows={8}
                spellcheck={false}
                class="w-full rounded-2xl border border-slate-300 bg-slate-900 p-3.5 font-mono text-xs text-amber-200 focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Explicit persistence opt-in (off by default) */}
      <div class="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <label class="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={persistOptIn}
            onChange={(e) => setPersistOptIn((e.target as HTMLInputElement).checked)}
            class="rounded border-slate-300"
          />
          <span>
            Optional: keep placeholder map in this tab&apos;s sessionStorage until closed (off by default)
          </span>
        </label>
        <span class="text-[11px] text-slate-500">
          Closing or refreshing clears in-memory secrets.
        </span>
      </div>
    </div>
  );
}
