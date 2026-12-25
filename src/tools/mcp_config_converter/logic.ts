import { MCP_CLIENT_DOCS, type McpClientId } from './docs-registry';
import { parseSimpleToml, serializeCodexToml, type TomlObject } from './toml';

export type CanonicalTransport = 'stdio' | 'http' | 'sse';

export interface CanonicalServer {
  name: string;
  transport: CanonicalTransport;
  command?: string;
  args?: string[];
  url?: string;
  headers?: Record<string, string>;
  env?: Record<string, string>;
  envFile?: string;
  disabled?: boolean;
  timeoutMs?: number;
  bearerTokenEnvVar?: string;
}

export interface CanonicalInput {
  id: string;
  description?: string;
  password?: boolean;
}

export interface CanonicalConfig {
  servers: CanonicalServer[];
  inputs: CanonicalInput[];
}

export interface ConversionWarning {
  severity: 'warn' | 'info';
  code:
    | 'HARDCODED_SECRET'
    | 'UNSUPPORTED_FIELD'
    | 'VAR_SYNTAX_CHANGED'
    | 'TRANSPORT_MAPPED';
  server?: string;
  message: string;
}

export interface ConversionResult {
  ok: boolean;
  output: string;
  error?: string;
  warnings: ConversionWarning[];
  serverCount: number;
}

const HARDCODED_SECRET_RE =
  /(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|xox[baprs]-[0-9A-Za-z-]{10,}|eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,})/;

function isVarPlaceholder(val: string): boolean {
  return /\$\{[^}]+\}|\$[A-Z_][A-Z0-9_]*|\{env:[A-Za-z0-9_]+\}/.test(val);
}

function checkHardcodedSecret(
  server: string,
  field: string,
  val: string,
  warnings: ConversionWarning[]
) {
  if (!val || isVarPlaceholder(val)) return;
  if (HARDCODED_SECRET_RE.test(val)) {
    warnings.push({
      severity: 'warn',
      code: 'HARDCODED_SECRET',
      server,
      message: `Possible hardcoded secret in "${server}" (${field}). Replace with an environment variable reference before committing.`,
    });
    return;
  }
  if (
    /^Bearer\s+[A-Za-z0-9._~+/=-]{16,}$/i.test(val.trim()) &&
    !/YOUR_|EXAMPLE|TOKEN_HERE/i.test(val)
  ) {
    warnings.push({
      severity: 'warn',
      code: 'HARDCODED_SECRET',
      server,
      message: `Hardcoded Bearer token detected in "${server}" (${field}). Use an env variable instead.`,
    });
  }
}

/**
 * Normalize any client's variable interpolation syntax into a canonical tag:
 * - __ENV:NAME__
 * - __ENV_DEFAULT:NAME:DEFAULT__
 * - __INPUT:ID__
 */
function normalizeVarsToCanonical(val: string, source: McpClientId): string {
  let out = val;
  if (source === 'opencode') {
    out = out.replace(/\{env:([A-Za-z_][A-Za-z0-9_]*)\}/g, '__ENV:$1__');
  }
  // ${env:NAME} (Cursor / VS Code)
  out = out.replace(/\$\{env:([A-Za-z_][A-Za-z0-9_]*)\}/g, '__ENV:$1__');
  // ${input:id} (VS Code)
  out = out.replace(/\$\{input:([A-Za-z0-9_-]+)\}/g, '__INPUT:$1__');
  // ${VAR:-default} (Claude Code)
  out = out.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*):-([^}]*)\}/g, '__ENV_DEFAULT:$1:$2__');
  // ${VAR} (Claude Code / Gemini CLI)
  out = out.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (full, name) => {
    if (name === 'workspaceFolder' || name === 'userHome') return full;
    return `__ENV:${name}__`;
  });
  // $VAR (Gemini CLI bare shell syntax)
  if (source === 'gemini-cli') {
    out = out.replace(/\$([A-Z_][A-Z0-9_]*)\b/g, '__ENV:$1__');
  }
  return out;
}

function formatVarsForTarget(
  val: string,
  target: McpClientId,
  serverName: string,
  warnings: ConversionWarning[],
  seenVarNotices: Set<string>
): string {
  const warnOnce = (key: string, code: ConversionWarning['code'], message: string) => {
    if (seenVarNotices.has(key)) return;
    seenVarNotices.add(key);
    warnings.push({ severity: 'warn', code, server: serverName, message });
  };

  let out = val;

  // Handle __ENV_DEFAULT:NAME:DEFAULT__
  out = out.replace(/__ENV_DEFAULT:([A-Za-z_][A-Za-z0-9_]*):([^_]*)__/g, (_, name, def) => {
    if (target === 'claude-code') return `\${${name}:-${def}}`;
    warnOnce(
      `default:${serverName}:${name}`,
      'VAR_SYNTAX_CHANGED',
      `${MCP_CLIENT_DOCS[target].name} does not support \${${name}:-${def}} default fallback syntax; converted to env reference for ${name}.`
    );
    if (target === 'cursor' || target === 'vscode') return `\${env:${name}}`;
    if (target === 'opencode') return `{env:${name}}`;
    if (target === 'gemini-cli') return `\${${name}}`;
    return `\${${name}}`;
  });

  // Handle __INPUT:id__
  out = out.replace(/__INPUT:([A-Za-z0-9_-]+)__/g, (_, id) => {
    if (target === 'vscode') return `\${input:${id}}`;
    const envName = id.toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    warnOnce(
      `input:${serverName}:${id}`,
      'VAR_SYNTAX_CHANGED',
      `VS Code interactive \${input:${id}} is not supported in ${MCP_CLIENT_DOCS[target].name}; mapped to environment variable ${envName}.`
    );
    if (target === 'cursor') return `\${env:${envName}}`;
    if (target === 'opencode') return `{env:${envName}}`;
    return `\${${envName}}`;
  });

  // Handle __ENV:NAME__
  out = out.replace(/__ENV:([A-Za-z_][A-Za-z0-9_]*)__/g, (_, name) => {
    if (target === 'claude-code' || target === 'gemini-cli') return `\${${name}}`;
    if (target === 'cursor' || target === 'vscode') return `\${env:${name}}`;
    if (target === 'opencode') return `{env:${name}}`;
    // Codex
    return `\${${name}}`;
  });

  // Warn on ${workspaceFolder} or ${userHome} if target is not Cursor/VS Code
  if (
    (out.includes('${workspaceFolder}') || out.includes('${userHome}')) &&
    target !== 'cursor' &&
    target !== 'vscode'
  ) {
    warnOnce(
      `ws:${serverName}`,
      'UNSUPPORTED_FIELD',
      `\${workspaceFolder} / \${userHome} variables are editor-specific and may not expand in ${MCP_CLIENT_DOCS[target].name}.`
    );
  }

  return out;
}

function stripJsonComments(raw: string): string {
  // Support basic JSONC (// comments) for opencode.jsonc / .vscode/mcp.json
  let out = '';
  let inStr = false;
  let escaped = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const next = raw[i + 1];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (inStr && ch === '\\') {
      out += ch;
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      out += ch;
      continue;
    }
    if (!inStr && ch === '/' && next === '/') {
      while (i < raw.length && raw[i] !== '\n') i++;
      out += '\n';
      continue;
    }
    out += ch;
  }
  return out;
}

function toStringRecord(obj: unknown, source: McpClientId): Record<string, string> | undefined {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (v !== undefined && v !== null) {
      out[k] = normalizeVarsToCanonical(String(v), source);
    }
  }
  return Object.keys(out).length ? out : undefined;
}

export function parseClientConfig(
  rawInput: string,
  source: McpClientId,
  warnings: ConversionWarning[]
): CanonicalConfig {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Input configuration is empty.');
  }

  if (source === 'codex') {
    const parsed = parseSimpleToml(trimmed);
    const mcpServers = (parsed.mcp_servers || {}) as TomlObject;
    const servers: CanonicalServer[] = [];

    for (const [name, entryRaw] of Object.entries(mcpServers)) {
      if (!entryRaw || typeof entryRaw !== 'object' || Array.isArray(entryRaw)) continue;
      const entry = entryRaw as TomlObject;
      const url = typeof entry.url === 'string' ? entry.url : undefined;
      const command = typeof entry.command === 'string' ? entry.command : undefined;
      const args = Array.isArray(entry.args) ? entry.args.map(String) : undefined;
      const env = toStringRecord(entry.env, 'codex');
      const headers = toStringRecord(entry.http_headers, 'codex') || {};
      const bearerEnv =
        typeof entry.bearer_token_env_var === 'string' ? entry.bearer_token_env_var : undefined;
      if (bearerEnv) {
        headers.Authorization = `Bearer __ENV:${bearerEnv}__`;
      }
      const timeoutSec =
        typeof entry.tool_timeout_sec === 'number' ? entry.tool_timeout_sec : undefined;
      const disabled = entry.enabled === false ? true : undefined;

      if (url) checkHardcodedSecret(name, 'url', url, warnings);
      if (env) {
        for (const [k, v] of Object.entries(env)) checkHardcodedSecret(name, `env.${k}`, v, warnings);
      }

      servers.push({
        name,
        transport: url ? 'http' : 'stdio',
        command,
        args,
        url,
        headers: Object.keys(headers).length ? headers : undefined,
        env,
        disabled,
        timeoutMs: timeoutSec ? timeoutSec * 1000 : undefined,
        bearerTokenEnvVar: bearerEnv,
      });
    }

    return { servers, inputs: [] };
  }

  let parsed: any;
  try {
    parsed = JSON.parse(stripJsonComments(trimmed));
  } catch (err: any) {
    throw new Error(`Invalid JSON syntax: ${err?.message || 'unable to parse JSON'}`);
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Root configuration must be a JSON object.');
  }

  const inputs: CanonicalInput[] = Array.isArray(parsed.inputs)
    ? parsed.inputs
        .filter((x: any) => x && typeof x.id === 'string')
        .map((x: any) => ({
          id: x.id,
          description: typeof x.description === 'string' ? x.description : undefined,
          password: Boolean(x.password),
        }))
    : [];

  let rawMap: Record<string, any> | undefined;
  if (source === 'vscode') {
    rawMap = parsed.servers || parsed.mcpServers;
  } else if (source === 'opencode') {
    rawMap = parsed.mcp?.servers || parsed.mcp || parsed.mcpServers;
  } else {
    rawMap = parsed.mcpServers || parsed.servers;
  }

  if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) {
    throw new Error(
      `Expected "${MCP_CLIENT_DOCS[source].rootKey}" object in ${MCP_CLIENT_DOCS[source].name} config.`
    );
  }

  const servers: CanonicalServer[] = [];

  for (const [name, entry] of Object.entries(rawMap)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;

    // Inspect raw values for hardcoded secrets before canonicalization
    if (entry.headers && typeof entry.headers === 'object') {
      for (const [k, v] of Object.entries(entry.headers)) {
        checkHardcodedSecret(name, `headers.${k}`, String(v), warnings);
      }
    }
    const rawEnvObj = source === 'opencode' ? entry.environment || entry.env : entry.env;
    if (rawEnvObj && typeof rawEnvObj === 'object') {
      for (const [k, v] of Object.entries(rawEnvObj)) {
        checkHardcodedSecret(name, `env.${k}`, String(v), warnings);
      }
    }

    let transport: CanonicalTransport = 'stdio';
    let command: string | undefined;
    let args: string[] | undefined;
    let url: string | undefined;

    if (source === 'opencode') {
      if (entry.type === 'remote' || entry.url) {
        transport = 'http';
        url = entry.url ? normalizeVarsToCanonical(String(entry.url), source) : undefined;
      } else {
        transport = 'stdio';
        if (Array.isArray(entry.command) && entry.command.length > 0) {
          command = normalizeVarsToCanonical(String(entry.command[0]), source);
          args = entry.command
            .slice(1)
            .map((a: unknown) => normalizeVarsToCanonical(String(a), source));
        } else if (typeof entry.command === 'string') {
          command = normalizeVarsToCanonical(entry.command, source);
          args = Array.isArray(entry.args)
            ? entry.args.map((a: unknown) => normalizeVarsToCanonical(String(a), source))
            : undefined;
        }
      }
    } else if (source === 'gemini-cli') {
      // Precedence: httpUrl (Streamable HTTP) > url (SSE) > command (stdio)
      if (typeof entry.httpUrl === 'string') {
        transport = 'http';
        url = normalizeVarsToCanonical(entry.httpUrl, source);
      } else if (typeof entry.url === 'string') {
        transport = 'sse';
        url = normalizeVarsToCanonical(entry.url, source);
      } else {
        transport = 'stdio';
        command = entry.command ? normalizeVarsToCanonical(String(entry.command), source) : undefined;
        args = Array.isArray(entry.args)
          ? entry.args.map((a: unknown) => normalizeVarsToCanonical(String(a), source))
          : undefined;
      }
    } else {
      const explicitType = typeof entry.type === 'string' ? entry.type.toLowerCase() : '';
      if (explicitType === 'sse') {
        transport = 'sse';
        url = entry.url ? normalizeVarsToCanonical(String(entry.url), source) : undefined;
      } else if (explicitType === 'http' || explicitType === 'streamable-http' || entry.url) {
        transport = 'http';
        url = entry.url ? normalizeVarsToCanonical(String(entry.url), source) : undefined;
      } else {
        transport = 'stdio';
        command = entry.command ? normalizeVarsToCanonical(String(entry.command), source) : undefined;
        args = Array.isArray(entry.args)
          ? entry.args.map((a: unknown) => normalizeVarsToCanonical(String(a), source))
          : undefined;
      }
    }

    const headers = toStringRecord(entry.headers, source);
    const env = toStringRecord(rawEnvObj, source);
    const envFile = typeof entry.envFile === 'string' ? entry.envFile : undefined;
    const disabled =
      entry.disabled === true || entry.enabled === false ? true : undefined;
    const timeoutMs = typeof entry.timeout === 'number' ? entry.timeout : undefined;

    servers.push({
      name,
      transport,
      command,
      args,
      url,
      headers,
      env,
      envFile,
      disabled,
      timeoutMs,
    });
  }

  return { servers, inputs };
}

function serializeClientConfig(
  canonical: CanonicalConfig,
  target: McpClientId,
  warnings: ConversionWarning[]
): string {
  const seenVarNotices = new Set<string>();
  const mapStr = (s: string, srv: string) =>
    formatVarsForTarget(s, target, srv, warnings, seenVarNotices);
  const mapRecord = (rec: Record<string, string> | undefined, srv: string) => {
    if (!rec) return undefined;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(rec)) out[k] = mapStr(v, srv);
    return out;
  };

  if (target === 'codex') {
    const outServers: Record<string, any> = {};
    for (const srv of canonical.servers) {
      const entry: Record<string, any> = {};
      if (srv.transport === 'stdio') {
        if (srv.command) entry.command = mapStr(srv.command, srv.name);
        if (srv.args && srv.args.length) {
          entry.args = srv.args.map((a) => mapStr(a, srv.name));
        }
        if (srv.env) entry.env = mapRecord(srv.env, srv.name);
      } else {
        if (srv.transport === 'sse') {
          warnings.push({
            severity: 'warn',
            code: 'TRANSPORT_MAPPED',
            server: srv.name,
            message: `Codex uses Streamable HTTP for remote servers; verify "${srv.name}" supports Streamable HTTP (not legacy SSE only).`,
          });
        }
        if (srv.url) {
          if (/__ENV/.test(srv.url) || /__INPUT/.test(srv.url)) {
            warnings.push({
              severity: 'warn',
              code: 'VAR_SYNTAX_CHANGED',
              server: srv.name,
              message: `Codex config.toml does not interpolate variables inside "url" for "${srv.name}". Replace with a literal URL.`,
            });
          }
          entry.url = mapStr(srv.url, srv.name);
        }
        if (srv.headers) {
          const remainingHeaders: Record<string, string> = {};
          for (const [hk, hv] of Object.entries(srv.headers)) {
            const bearerEnvMatch =
              hk.toLowerCase() === 'authorization'
                ? hv.match(/^Bearer\s+__(?:ENV|INPUT):([A-Za-z0-9_-]+)__$/i)
                : null;
            if (bearerEnvMatch) {
              entry.bearer_token_env_var = bearerEnvMatch[1]
                .toUpperCase()
                .replace(/[^A-Z0-9_]/g, '_');
            } else {
              remainingHeaders[hk] = mapStr(hv, srv.name);
            }
          }
          if (Object.keys(remainingHeaders).length > 0) {
            entry.http_headers = remainingHeaders;
          }
        }
      }
      if (srv.disabled) entry.enabled = false;
      if (srv.timeoutMs) entry.tool_timeout_sec = Math.max(1, Math.round(srv.timeoutMs / 1000));
      if (srv.envFile) {
        warnings.push({
          severity: 'warn',
          code: 'UNSUPPORTED_FIELD',
          server: srv.name,
          message: `Codex config.toml does not support VS Code "envFile" ("${srv.envFile}"). Load variables in your shell or [mcp_servers.${srv.name}.env].`,
        });
      }
      outServers[srv.name] = entry;
    }
    return serializeCodexToml(outServers);
  }

  const outMap: Record<string, any> = {};
  for (const srv of canonical.servers) {
    if (srv.envFile && target !== 'vscode') {
      warnings.push({
        severity: 'warn',
        code: 'UNSUPPORTED_FIELD',
        server: srv.name,
        message: `"envFile" ("${srv.envFile}") is specific to VS Code .vscode/mcp.json and is omitted in ${MCP_CLIENT_DOCS[target].name}.`,
      });
    }

    if (target === 'opencode') {
      const entry: Record<string, any> = {};
      if (srv.transport === 'stdio') {
        entry.type = 'local';
        const cmdArr: string[] = [];
        if (srv.command) cmdArr.push(mapStr(srv.command, srv.name));
        if (srv.args) cmdArr.push(...srv.args.map((a) => mapStr(a, srv.name)));
        entry.command = cmdArr;
        if (srv.env) entry.environment = mapRecord(srv.env, srv.name);
      } else {
        entry.type = 'remote';
        if (srv.url) entry.url = mapStr(srv.url, srv.name);
        if (srv.headers) entry.headers = mapRecord(srv.headers, srv.name);
      }
      if (srv.disabled) entry.disabled = true;
      outMap[srv.name] = entry;
      continue;
    }

    if (target === 'gemini-cli') {
      const entry: Record<string, any> = {};
      if (srv.transport === 'stdio') {
        if (srv.command) entry.command = mapStr(srv.command, srv.name);
        if (srv.args) entry.args = srv.args.map((a) => mapStr(a, srv.name));
        if (srv.env) entry.env = mapRecord(srv.env, srv.name);
      } else if (srv.transport === 'sse') {
        if (srv.url) entry.url = mapStr(srv.url, srv.name);
        if (srv.headers) entry.headers = mapRecord(srv.headers, srv.name);
      } else {
        if (srv.url) entry.httpUrl = mapStr(srv.url, srv.name);
        if (srv.headers) entry.headers = mapRecord(srv.headers, srv.name);
      }
      if (srv.timeoutMs) entry.timeout = srv.timeoutMs;
      if (srv.disabled) {
        warnings.push({
          severity: 'info',
          code: 'UNSUPPORTED_FIELD',
          server: srv.name,
          message: `Gemini CLI settings.json does not use an inline "disabled" flag on server "${srv.name}"; remove or exclude the server to disable it.`,
        });
      }
      outMap[srv.name] = entry;
      continue;
    }

    if (target === 'vscode') {
      const entry: Record<string, any> = { type: srv.transport };
      if (srv.transport === 'stdio') {
        if (srv.command) entry.command = mapStr(srv.command, srv.name);
        if (srv.args) entry.args = srv.args.map((a) => mapStr(a, srv.name));
        if (srv.env) entry.env = mapRecord(srv.env, srv.name);
        if (srv.envFile) entry.envFile = srv.envFile;
      } else {
        if (srv.url) entry.url = mapStr(srv.url, srv.name);
        if (srv.headers) entry.headers = mapRecord(srv.headers, srv.name);
      }
      outMap[srv.name] = entry;
      continue;
    }

    if (target === 'cursor') {
      const entry: Record<string, any> = {};
      if (srv.transport === 'stdio') {
        if (srv.command) entry.command = mapStr(srv.command, srv.name);
        if (srv.args) entry.args = srv.args.map((a) => mapStr(a, srv.name));
        if (srv.env) entry.env = mapRecord(srv.env, srv.name);
      } else {
        if (srv.url) entry.url = mapStr(srv.url, srv.name);
        if (srv.headers) entry.headers = mapRecord(srv.headers, srv.name);
      }
      outMap[srv.name] = entry;
      continue;
    }

    // claude-code
    const entry: Record<string, any> = { type: srv.transport };
    if (srv.transport === 'stdio') {
      if (srv.command) entry.command = mapStr(srv.command, srv.name);
      if (srv.args) entry.args = srv.args.map((a) => mapStr(a, srv.name));
      if (srv.env) entry.env = mapRecord(srv.env, srv.name);
    } else {
      if (srv.url) entry.url = mapStr(srv.url, srv.name);
      if (srv.headers) entry.headers = mapRecord(srv.headers, srv.name);
    }
    outMap[srv.name] = entry;
  }

  if (target === 'vscode') {
    const root: Record<string, any> = {};
    if (canonical.inputs.length > 0) {
      root.inputs = canonical.inputs.map((inp) => ({
        id: inp.id,
        type: 'promptString',
        description: inp.description || `Enter value for ${inp.id}`,
        password: inp.password ?? true,
      }));
    }
    root.servers = outMap;
    return JSON.stringify(root, null, 2) + '\n';
  }

  if (target === 'opencode') {
    return (
      JSON.stringify(
        {
          $schema: 'https://opencode.ai/config.json',
          mcp: { servers: outMap },
        },
        null,
        2
      ) + '\n'
    );
  }

  return JSON.stringify({ mcpServers: outMap }, null, 2) + '\n';
}

export function convertMcpConfig(
  rawInput: string,
  source: McpClientId,
  target: McpClientId
): ConversionResult {
  const warnings: ConversionWarning[] = [];
  try {
    const canonical = parseClientConfig(rawInput, source, warnings);
    if (canonical.servers.length === 0) {
      return {
        ok: false,
        output: '',
        error: 'No MCP server entries were found in the input configuration.',
        warnings,
        serverCount: 0,
      };
    }
    const output = serializeClientConfig(canonical, target, warnings);
    return {
      ok: true,
      output,
      warnings,
      serverCount: canonical.servers.length,
    };
  } catch (err: any) {
    return {
      ok: false,
      output: '',
      error: err?.message || 'Unable to parse input configuration.',
      warnings,
      serverCount: 0,
    };
  }
}
