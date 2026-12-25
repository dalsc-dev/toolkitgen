import type { PresetConfig } from '@lib/presets';
import { MCP_CLIENT_DOCS, MCP_CLIENT_IDS, type McpClientId } from './docs-registry';

export interface McpPairSpec {
  source: McpClientId;
  target: McpClientId;
  indexable: boolean;
  reason?: string;
  keyDifferences: Array<{ aspect: string; sourceVal: string; targetVal: string }>;
  beforeExample: string;
  afterExample: string;
  edgeCaseTitle: string;
  edgeCaseDetail: string;
}

const INDEXABLE_PAIR_SPECS: McpPairSpec[] = [
  {
    source: 'cursor',
    target: 'claude-code',
    indexable: true,
    reason: 'Highest-volume migration from Cursor IDE to Claude Code CLI.',
    keyDifferences: [
      { aspect: 'File path', sourceVal: '.cursor/mcp.json', targetVal: '.mcp.json' },
      { aspect: 'Env syntax', sourceVal: '${env:GITHUB_TOKEN}', targetVal: '${GITHUB_TOKEN}' },
      { aspect: 'Remote transport', sourceVal: 'url + headers (implicit)', targetVal: 'Explicit type: "http" + url + headers' },
    ],
    beforeExample: `{\n  "mcpServers": {\n    "github": {\n      "url": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${env:GITHUB_TOKEN}" }\n    }\n  }\n}`,
    afterExample: `{\n  "mcpServers": {\n    "github": {\n      "type": "http",\n      "url": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${GITHUB_TOKEN}" }\n    }\n  }\n}`,
    edgeCaseTitle: 'Editor variables (${workspaceFolder}) in Cursor args',
    edgeCaseDetail: 'Cursor supports ${workspaceFolder} and ${userHome} in stdio args, whereas Claude Code runs in the shell and does not expand editor-only tokens; the converter flags them with an unsupported-field warning so you can replace them with relative paths.',
  },
  {
    source: 'claude-code',
    target: 'cursor',
    indexable: true,
    reason: 'Teams sharing repo-root .mcp.json with Cursor IDE contributors.',
    keyDifferences: [
      { aspect: 'File path', sourceVal: '.mcp.json', targetVal: '.cursor/mcp.json' },
      { aspect: 'Env syntax', sourceVal: '${VAR} / ${VAR:-default}', targetVal: '${env:VAR} (no default fallback)' },
      { aspect: 'Remote transport', sourceVal: 'type: "http" + url', targetVal: 'url + headers' },
    ],
    beforeExample: `{\n  "mcpServers": {\n    "docs": {\n      "type": "stdio",\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./src"],\n      "env": { "LOG_LEVEL": "\${LOG_LEVEL:-info}" }\n    }\n  }\n}`,
    afterExample: `{\n  "mcpServers": {\n    "docs": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./src"],\n      "env": { "LOG_LEVEL": "\${env:LOG_LEVEL}" }\n    }\n  }\n}`,
    edgeCaseTitle: 'Shell fallback syntax (${VAR:-default})',
    edgeCaseDetail: 'Claude Code supports bash-style default values (${LOG_LEVEL:-info}), while Cursor only expands ${env:LOG_LEVEL}. The converter strips the fallback and warns you to ensure LOG_LEVEL is set in your environment.',
  },
  {
    source: 'cursor',
    target: 'vscode',
    indexable: true,
    reason: 'Frequent migration between the two most popular MCP-capable editors.',
    keyDifferences: [
      { aspect: 'Root key', sourceVal: '"mcpServers"', targetVal: '"servers"' },
      { aspect: 'File path', sourceVal: '.cursor/mcp.json', targetVal: '.vscode/mcp.json' },
      { aspect: 'Transport type', sourceVal: 'Inferred from command vs url', targetVal: 'Explicit type: "stdio" | "http" | "sse"' },
    ],
    beforeExample: `{\n  "mcpServers": {\n    "api": {\n      "url": "https://mcp.example.com/mcp",\n      "headers": { "Authorization": "Bearer \${env:API_KEY}" }\n    }\n  }\n}`,
    afterExample: `{\n  "servers": {\n    "api": {\n      "type": "http",\n      "url": "https://mcp.example.com/mcp",\n      "headers": { "Authorization": "Bearer \${env:API_KEY}" }\n    }\n  }\n}`,
    edgeCaseTitle: 'Root key rename (mcpServers to servers)',
    edgeCaseDetail: 'Pasting a Cursor file directly into .vscode/mcp.json silently fails to register servers because VS Code expects the top-level "servers" key rather than "mcpServers". Both clients share ${env:NAME} syntax.',
  },
  {
    source: 'vscode',
    target: 'cursor',
    indexable: true,
    reason: 'Exporting VS Code Copilot workspace MCP setups into Cursor.',
    keyDifferences: [
      { aspect: 'Root key', sourceVal: '"servers" + "inputs"', targetVal: '"mcpServers" (no inputs array)' },
      { aspect: 'Secret prompts', sourceVal: '${input:apiToken}', targetVal: '${env:APITOKEN}' },
      { aspect: 'Env file', sourceVal: 'Supports envFile: ".env"', targetVal: 'Not supported; use env object' },
    ],
    beforeExample: `{\n  "inputs": [{ "id": "api_token", "type": "promptString", "password": true }],\n  "servers": {\n    "api": {\n      "type": "http",\n      "url": "https://mcp.example.com/mcp",\n      "headers": { "Authorization": "Bearer \${input:api_token}" }\n    }\n  }\n}`,
    afterExample: `{\n  "mcpServers": {\n    "api": {\n      "url": "https://mcp.example.com/mcp",\n      "headers": { "Authorization": "Bearer \${env:API_TOKEN}" }\n    }\n  }\n}`,
    edgeCaseTitle: 'VS Code ${input:id} prompts and envFile',
    edgeCaseDetail: 'Cursor does not support VS Code interactive inputs prompts or envFile paths. The converter rewrites ${input:api_token} to ${env:API_TOKEN} and emits warnings for omitted inputs and envFile fields.',
  },
  {
    source: 'claude-code',
    target: 'vscode',
    indexable: true,
    reason: 'Syncing team-committed .mcp.json into VS Code Copilot .vscode/mcp.json.',
    keyDifferences: [
      { aspect: 'Root key', sourceVal: '"mcpServers"', targetVal: '"servers"' },
      { aspect: 'Env syntax', sourceVal: '${API_KEY}', targetVal: '${env:API_KEY}' },
      { aspect: 'File path', sourceVal: '.mcp.json', targetVal: '.vscode/mcp.json' },
    ],
    beforeExample: `{\n  "mcpServers": {\n    "github": {\n      "type": "http",\n      "url": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${GITHUB_TOKEN}" }\n    }\n  }\n}`,
    afterExample: `{\n  "servers": {\n    "github": {\n      "type": "http",\n      "url": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${env:GITHUB_TOKEN}" }\n    }\n  }\n}`,
    edgeCaseTitle: 'Variable prefix conversion (${VAR} to ${env:VAR})',
    edgeCaseDetail: 'VS Code requires the explicit env: namespace (${env:GITHUB_TOKEN}) inside .vscode/mcp.json, unlike Claude Code which resolves bare ${GITHUB_TOKEN} directly from the shell.',
  },
  {
    source: 'vscode',
    target: 'claude-code',
    indexable: true,
    reason: 'Converting editor-only .vscode/mcp.json into portable .mcp.json for CLI and CI.',
    keyDifferences: [
      { aspect: 'Root key', sourceVal: '"servers"', targetVal: '"mcpServers"' },
      { aspect: 'Env & inputs', sourceVal: '${env:NAME}, ${input:id}', targetVal: '${NAME}' },
      { aspect: 'File path', sourceVal: '.vscode/mcp.json', targetVal: '.mcp.json' },
    ],
    beforeExample: `{\n  "inputs": [{ "id": "gh_pat", "type": "promptString", "password": true }],\n  "servers": {\n    "github": {\n      "type": "http",\n      "url": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${input:gh_pat}" }\n    }\n  }\n}`,
    afterExample: `{\n  "mcpServers": {\n    "github": {\n      "type": "http",\n      "url": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${GH_PAT}" }\n    }\n  }\n}`,
    edgeCaseTitle: 'Stripping VS Code-only inputs and envFile',
    edgeCaseDetail: 'Portable .mcp.json rejects VS Code ${input:...} prompts. The converter converts ${input:gh_pat} to ${GH_PAT} and warns if envFile was dropped so you can export those variables in your shell.',
  },
  {
    source: 'claude-code',
    target: 'codex',
    indexable: true,
    reason: 'High-friction JSON-to-TOML conversion from Claude Code to OpenAI Codex CLI.',
    keyDifferences: [
      { aspect: 'Serialization', sourceVal: 'JSON (.mcp.json)', targetVal: 'TOML (.codex/config.toml)' },
      { aspect: 'Table structure', sourceVal: '"mcpServers": { "name": {} }', targetVal: '[mcp_servers.<name>] + [mcp_servers.<name>.env]' },
      { aspect: 'Bearer auth', sourceVal: 'headers.Authorization: "Bearer ${VAR}"', targetVal: 'bearer_token_env_var = "VAR"' },
    ],
    beforeExample: `{\n  "mcpServers": {\n    "github": {\n      "type": "http",\n      "url": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${GITHUB_TOKEN}" }\n    }\n  }\n}`,
    afterExample: `[mcp_servers.github]\nurl = "https://api.githubcopilot.com/mcp/"\nbearer_token_env_var = "GITHUB_TOKEN"`,
    edgeCaseTitle: 'Authorization Bearer header extraction to bearer_token_env_var',
    edgeCaseDetail: 'OpenAI Codex expects bearer_token_env_var = "GITHUB_TOKEN" rather than an interpolated Authorization header string, and does not expand ${VAR} inside url fields.',
  },
  {
    source: 'cursor',
    target: 'codex',
    indexable: true,
    reason: 'Cursor users adopting OpenAI Codex CLI/IDE extension with TOML config.',
    keyDifferences: [
      { aspect: 'Format', sourceVal: 'JSON (.cursor/mcp.json)', targetVal: 'TOML (.codex/config.toml)' },
      { aspect: 'Bearer token', sourceVal: 'headers.Authorization: "Bearer ${env:VAR}"', targetVal: 'bearer_token_env_var = "VAR"' },
      { aspect: 'Stdio env', sourceVal: '"env": { "K": "V" }', targetVal: '[mcp_servers.<name>.env] subtable' },
    ],
    beforeExample: `{\n  "mcpServers": {\n    "github": {\n      "url": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${env:GITHUB_PAT}" }\n    }\n  }\n}`,
    afterExample: `[mcp_servers.github]\nurl = "https://api.githubcopilot.com/mcp/"\nbearer_token_env_var = "GITHUB_PAT"`,
    edgeCaseTitle: 'Nested TOML env subtable & quoted server names',
    edgeCaseDetail: 'Server keys containing dots or spaces must be quoted in TOML headers (e.g. [mcp_servers."my.server"]), and Cursor ${env:VAR} Bearer headers are lifted cleanly into bearer_token_env_var.',
  },
  {
    source: 'claude-code',
    target: 'gemini-cli',
    indexable: true,
    reason: 'Cross-CLI sharing between Claude Code and Google Gemini CLI.',
    keyDifferences: [
      { aspect: 'File path', sourceVal: '.mcp.json', targetVal: '.gemini/settings.json' },
      { aspect: 'Streamable HTTP', sourceVal: 'type: "http" + url', targetVal: 'httpUrl (highest precedence)' },
      { aspect: 'Legacy SSE', sourceVal: 'type: "sse" + url', targetVal: 'url (second precedence)' },
    ],
    beforeExample: `{\n  "mcpServers": {\n    "github": {\n      "type": "http",\n      "url": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${GITHUB_TOKEN}" }\n    }\n  }\n}`,
    afterExample: `{\n  "mcpServers": {\n    "github": {\n      "httpUrl": "https://api.githubcopilot.com/mcp/",\n      "headers": { "Authorization": "Bearer \${GITHUB_TOKEN}" }\n    }\n  }\n}`,
    edgeCaseTitle: 'Streamable HTTP (httpUrl) vs SSE (url) key split',
    edgeCaseDetail: 'Gemini CLI treats "url" as legacy SSE and "httpUrl" as Streamable HTTP. Putting a Streamable HTTP endpoint under "url" causes connection errors; this converter maps type: "http" to httpUrl and type: "sse" to url.',
  },
  {
    source: 'claude-code',
    target: 'opencode',
    indexable: true,
    reason: 'Growing open-source terminal agent with the most divergent JSON schema.',
    keyDifferences: [
      { aspect: 'Root & type', sourceVal: 'mcpServers, type: "stdio"|"http"', targetVal: 'mcp.servers, type: "local"|"remote"' },
      { aspect: 'Command shape', sourceVal: 'command: "npx", args: ["-y", "pkg"]', targetVal: 'command: ["npx", "-y", "pkg"] (single array)' },
      { aspect: 'Env & syntax', sourceVal: 'env: { K: "${VAR}" }', targetVal: 'environment: { K: "{env:VAR}" } (no $)' },
    ],
    beforeExample: `{\n  "mcpServers": {\n    "fs": {\n      "type": "stdio",\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./src"],\n      "env": { "LOG_LEVEL": "\${LOG_LEVEL}" }\n    }\n  }\n}`,
    afterExample: `{\n  "$schema": "https://opencode.ai/config.json",\n  "mcp": {\n    "servers": {\n      "fs": {\n        "type": "local",\n        "command": ["npx", "-y", "@modelcontextprotocol/server-filesystem", "./src"],\n        "environment": { "LOG_LEVEL": "{env:LOG_LEVEL}" }\n      }\n    }\n  }\n}`,
    edgeCaseTitle: 'Merging command + args array, mcp.servers schema, and {env:VAR} without $',
    edgeCaseDetail: 'Current opencode.ai/config.json places servers under mcp.servers.<name> (direct mcp.<name> is deprecated, though accepted on input), rejects separate args arrays and unknown keys (additionalProperties: false), and uses {env:VAR} without a leading dollar sign.',
  },
];

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildPairArticle(spec: McpPairSpec): string {
  const src = MCP_CLIENT_DOCS[spec.source];
  const dst = MCP_CLIENT_DOCS[spec.target];
  const rows = spec.keyDifferences
    .map(
      (d) => `<tr>
      <td class="px-5 py-3 font-semibold text-slate-900">${escapeHtml(d.aspect)}</td>
      <td class="px-5 py-3 font-mono text-xs text-slate-700">${escapeHtml(d.sourceVal)}</td>
      <td class="px-5 py-3 font-mono text-xs text-emerald-800">${escapeHtml(d.targetVal)}</td>
    </tr>`
    )
    .join('\n');

  return `<section class="space-y-6">
  <h2>${src.name} (${src.configPath}) to ${dst.name} (${dst.configPath}) Format Differences</h2>
  <p>Converting an MCP server config from ${src.name} to ${dst.name} requires translating the root container key, transport declaration, and environment variable interpolation syntax so the target client loads your servers without startup errors.</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${src.name} to ${dst.name} format diff table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Schema Field</th>
          <th class="px-5 py-3">${src.name} (${src.configPath})</th>
          <th class="px-5 py-3">${dst.name} (${dst.configPath})</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white">
        ${rows}
      </tbody>
    </table>
  </div>
  <h3>Before &amp; After Example</h3>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Source: ${src.name} (${src.configPath})</p>
      <pre class="text-xs font-mono text-slate-800 overflow-x-auto m-0 whitespace-pre">${escapeHtml(spec.beforeExample)}</pre>
    </div>
    <div class="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
      <p class="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">Target: ${dst.name} (${dst.configPath})</p>
      <pre class="text-xs font-mono text-slate-800 overflow-x-auto m-0 whitespace-pre">${escapeHtml(spec.afterExample)}</pre>
    </div>
  </div>
  <h3>Edge Case: ${escapeHtml(spec.edgeCaseTitle)}</h3>
  <p>${escapeHtml(spec.edgeCaseDetail)}</p>
  <h3>Official Documentation References (Verified ${src.verifiedDate})</h3>
  <ul>
    <li><strong>${src.name}:</strong> <a href="${src.officialDocUrl}" target="_blank" rel="noopener noreferrer">${src.docSection}</a> (${src.configPath})</li>
    <li><strong>${dst.name}:</strong> <a href="${dst.officialDocUrl}" target="_blank" rel="noopener noreferrer">${dst.docSection}</a> (${dst.configPath})</li>
  </ul>
  <p>Before committing converted configs to git, scrub any accidental tokens with <a href="/tool/env_secret_scrubber">.env &amp; Stack-Trace Secret Scrubber</a>.</p>
</section>`;
}

const indexablePairMap = new Map<string, McpPairSpec>(
  INDEXABLE_PAIR_SPECS.map((p) => [`${p.source}-to-${p.target}`, p])
);

export const MCP_CONVERTER_PRESETS: PresetConfig[] = [];

for (const source of MCP_CLIENT_IDS) {
  for (const target of MCP_CLIENT_IDS) {
    if (source === target) continue;
    const slug = `${source}-to-${target}`;
    const src = MCP_CLIENT_DOCS[source];
    const dst = MCP_CLIENT_DOCS[target];
    const curated = indexablePairMap.get(slug);

    if (curated) {
      const titleBase = `${src.shortName} to ${dst.shortName} MCP Converter`;
      const fullTitle = `${titleBase} | Toolkit Gen`;
      MCP_CONVERTER_PRESETS.push({
        toolId: 'mcp_config_converter',
        preset: slug,
        label: `${src.shortName} -> ${dst.shortName}`,
        name: titleBase,
        title: fullTitle.length <= 60 ? fullTitle : `${src.shortName} to ${dst.shortName} MCP | Toolkit Gen`,
        description: `Convert ${src.name} (${src.configPath}) to ${dst.name} (${dst.configPath}) in your browser with env syntax translation and secret warnings.`,
        quickAnswer: `Convert ${src.name} (${src.configPath}, ${src.rootKey}) into ${dst.name} (${dst.configPath}, ${dst.rootKey}) locally in your browser. Automatically maps transport fields and variable syntax (${src.varSyntax} to ${dst.varSyntax}) and flags hardcoded tokens or unsupported fields.`,
        queryParams: { source, target },
        noindex: false,
        schemaMode: 'breadcrumb-only',
        howTo: [
          {
            name: `Paste your ${src.name} ${src.configPath}`,
            text: `Paste or edit your ${src.format.toUpperCase()} server definitions in the Source panel (preloaded with a verified ${src.name} example).`,
          },
          {
            name: 'Review conversion warnings',
            text: `Check the warnings panel for hardcoded tokens, variable syntax changes, or ${src.name}-only fields not supported by ${dst.name}.`,
          },
          {
            name: `Copy into ${dst.configPath}`,
            text: `Copy the generated ${dst.format.toUpperCase()} output and save it to ${dst.configPath} (or ${dst.globalPath}).`,
          },
        ],
        faq: [],
        articleHtml: buildPairArticle(curated),
      });
    } else {
      // Remaining 20 pairs: generated as noindex (excluded from sitemap until Wave-1 pairs prove indexing & clicks)
      const fallbackSpec: McpPairSpec = {
        source,
        target,
        indexable: false,
        keyDifferences: [
          { aspect: 'File path', sourceVal: src.configPath, targetVal: dst.configPath },
          { aspect: 'Root key', sourceVal: src.rootKey, targetVal: dst.rootKey },
          { aspect: 'Env syntax', sourceVal: src.varSyntax, targetVal: dst.varSyntax },
        ],
        beforeExample: src.sampleConfig,
        afterExample: dst.sampleConfig,
        edgeCaseTitle: `Field compatibility between ${src.name} and ${dst.name}`,
        edgeCaseDetail: `Check the warnings banner after conversion for client-specific properties (such as VS Code inputs/envFile, Codex bearer_token_env_var, or OpenCode command arrays) before saving ${dst.configPath}.`,
      };
      MCP_CONVERTER_PRESETS.push({
        toolId: 'mcp_config_converter',
        preset: slug,
        label: `${src.shortName} -> ${dst.shortName}`,
        name: `${src.shortName} to ${dst.shortName} MCP Converter`,
        title: `${src.shortName} to ${dst.shortName} MCP | Toolkit Gen`,
        description: `Convert ${src.name} (${src.configPath}) to ${dst.name} (${dst.configPath}) locally in your browser.`,
        quickAnswer: `Translate ${src.name} (${src.configPath}) MCP server definitions into ${dst.name} (${dst.configPath}) format locally in your browser.`,
        queryParams: { source, target },
        noindex: true,
        schemaMode: 'breadcrumb-only',
        howTo: [
          {
            name: `Paste ${src.configPath} and copy ${dst.configPath}`,
            text: `Inspect warnings and copy the generated ${dst.name} configuration.`,
          },
        ],
        faq: [],
        articleHtml: buildPairArticle(fallbackSpec),
      });
    }
  }
}
