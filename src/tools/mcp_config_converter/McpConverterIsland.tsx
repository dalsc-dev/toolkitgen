import { useMemo, useState } from 'preact/hooks';
import { MCP_CLIENT_DOCS, MCP_CLIENT_IDS, type McpClientId } from './docs-registry';
import { convertMcpConfig } from './logic';

interface Props {
  initialSource?: McpClientId;
  initialTarget?: McpClientId;
}

function isValidClient(val: unknown): val is McpClientId {
  return typeof val === 'string' && MCP_CLIENT_IDS.includes(val as McpClientId);
}

function resolveInitial(
  propSource?: McpClientId,
  propTarget?: McpClientId
): { source: McpClientId; target: McpClientId } {
  let source: McpClientId = isValidClient(propSource) ? propSource : 'claude-code';
  let target: McpClientId = isValidClient(propTarget) ? propTarget : 'cursor';

  if (typeof window !== 'undefined') {
    const winPreset = (window as any).__TG_INITIAL_PRESET__;
    if (winPreset && isValidClient(winPreset.source)) source = winPreset.source;
    if (winPreset && isValidClient(winPreset.target)) target = winPreset.target;
    const sp = new URLSearchParams(window.location.search);
    const qs = sp.get('source');
    const qt = sp.get('target');
    if (isValidClient(qs)) source = qs;
    if (isValidClient(qt)) target = qt;
  }

  if (source === target) {
    target = source === 'claude-code' ? 'cursor' : 'claude-code';
  }
  return { source, target };
}

export default function McpConverterIsland({ initialSource, initialTarget }: Props) {
  const init = resolveInitial(initialSource, initialTarget);
  const [source, setSource] = useState<McpClientId>(init.source);
  const [target, setTarget] = useState<McpClientId>(init.target);
  const [input, setInput] = useState<string>(() => MCP_CLIENT_DOCS[init.source].sampleConfig);
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => convertMcpConfig(input, source, target),
    [input, source, target]
  );

  const notifySuccess = (ok: boolean) => {
    if (typeof window !== 'undefined' && ok) {
      window.dispatchEvent(
        new CustomEvent('tg:tool-result', {
          detail: { toolId: 'mcp_config_converter', ok: true },
        })
      );
    }
  };

  const handleSourceChange = (next: McpClientId) => {
    setSource(next);
    setInput(MCP_CLIENT_DOCS[next].sampleConfig);
  };

  const handleSwap = () => {
    const prevSource = source;
    const prevTarget = target;
    setSource(prevTarget);
    setTarget(prevSource);
    if (result.ok && result.output.trim()) {
      setInput(result.output);
    } else {
      setInput(MCP_CLIENT_DOCS[prevTarget].sampleConfig);
    }
  };

  const handleCopy = () => {
    if (!result.ok || !result.output) return;
    navigator.clipboard.writeText(result.output).then(() => {
      setCopied(true);
      notifySuccess(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleDownload = () => {
    if (!result.ok || !result.output) return;
    const dst = MCP_CLIENT_DOCS[target];
    const filename = dst.configPath.split('/').pop() || 'mcp.json';
    const blob = new Blob([result.output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    notifySuccess(true);
  };

  const srcSpec = MCP_CLIENT_DOCS[source];
  const dstSpec = MCP_CLIENT_DOCS[target];

  return (
    <div class="space-y-6" data-testid="mcp-converter-root">
      {/* Controls bar */}
      <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
        <div class="space-y-1.5">
          <label for="mcp-source-select" class="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Source Client ({srcSpec.configPath})
          </label>
          <select
            id="mcp-source-select"
            value={source}
            onChange={(e) => handleSourceChange((e.target as HTMLSelectElement).value as McpClientId)}
            class="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-900 focus:border-[#C44322] focus:outline-none"
          >
            {MCP_CLIENT_IDS.map((id) => (
              <option key={id} value={id}>
                {MCP_CLIENT_DOCS[id].name} ({MCP_CLIENT_DOCS[id].configPath})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          class="h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-800 transition-colors"
        >
          Swap
        </button>

        <div class="space-y-1.5">
          <label for="mcp-target-select" class="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Target Client ({dstSpec.configPath})
          </label>
          <select
            id="mcp-target-select"
            value={target}
            onChange={(e) => {
              setTarget((e.target as HTMLSelectElement).value as McpClientId);
              notifySuccess(result.ok);
            }}
            class="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-900 focus:border-[#C44322] focus:outline-none"
          >
            {MCP_CLIENT_IDS.map((id) => (
              <option key={id} value={id}>
                {MCP_CLIENT_DOCS[id].name} ({MCP_CLIENT_DOCS[id].configPath})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Editor panels */}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <label for="mcp-input-area" class="text-xs font-bold uppercase tracking-wider text-slate-600">
              Source {srcSpec.format.toUpperCase()} ({srcSpec.rootKey})
            </label>
            <button
              type="button"
              onClick={() => setInput(srcSpec.sampleConfig)}
              class="text-xs font-semibold text-[#C44322] hover:underline"
            >
              Load official sample
            </button>
          </div>
          <textarea
            id="mcp-input-area"
            value={input}
            onInput={(e) => setInput((e.target as HTMLTextAreaElement).value)}
            rows={15}
            spellcheck={false}
            class="w-full rounded-2xl border border-slate-300 bg-slate-50 p-3.5 font-mono text-xs text-slate-900 focus:border-[#C44322] focus:bg-white focus:outline-none"
          />
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <label for="mcp-output-area" class="text-xs font-bold uppercase tracking-wider text-slate-600">
              Target {dstSpec.format.toUpperCase()} ({dstSpec.configPath})
            </label>
            <div class="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!result.ok}
                class="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold transition-colors"
              >
                {copied ? 'Copied' : 'Copy Output'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!result.ok}
                class="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-xs font-bold border border-slate-200 transition-colors"
              >
                Download
              </button>
            </div>
          </div>
          <textarea
            id="mcp-output-area"
            readOnly
            value={result.ok ? result.output : ''}
            rows={15}
            spellcheck={false}
            placeholder={result.error || 'Converted configuration will appear here...'}
            class="w-full rounded-2xl border border-slate-300 bg-slate-900 p-3.5 font-mono text-xs text-emerald-300 focus:outline-none"
          />
        </div>
      </div>

      {/* Parse error banner */}
      {!result.ok && result.error && (
        <div role="alert" class="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-900">
          Parse error: {result.error}
        </div>
      )}

      {/* Warnings panel */}
      {result.warnings.length > 0 && (
        <div class="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2" data-testid="mcp-warnings">
          <p class="text-xs font-black uppercase tracking-wider text-amber-900 m-0">
            Conversion Warnings ({result.warnings.length})
          </p>
          <ul class="list-disc pl-5 space-y-1 text-xs text-amber-950 m-0">
            {result.warnings.map((w, idx) => (
              <li key={idx}>
                <strong class="font-mono">[{w.code}]</strong> {w.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Quick metadata strip */}
      <div class="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>{result.serverCount}</strong> server(s) converted from <code>{srcSpec.configPath}</code> to <code>{dstSpec.configPath}</code>.
        </span>
        <span class="text-[11px] text-slate-500">
          Review generated config before committing; never store raw secrets in git.
        </span>
      </div>
    </div>
  );
}
