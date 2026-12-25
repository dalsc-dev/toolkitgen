/**
 * Minimal zero-dependency TOML parser & serializer for MCP config.toml files.
 * Supports [table.path], quoted keys, string/boolean/number values, string arrays,
 * inline tables { k = "v" }, and # line comments.
 */

export type TomlValue = string | number | boolean | TomlValue[] | TomlObject;
export interface TomlObject {
  [key: string]: TomlValue;
}

function stripInlineComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inDouble && ch === '\\') {
      escaped = true;
      continue;
    }
    if (!inSingle && ch === '"') inDouble = !inDouble;
    else if (!inDouble && ch === "'") inSingle = !inSingle;
    else if (!inSingle && !inDouble && ch === '#') {
      return line.slice(0, i).trim();
    }
  }
  return line.trim();
}

function splitTopLevel(str: string, sep: string): string[] {
  const parts: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  let depthBracket = 0;
  let depthBrace = 0;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (escaped) {
      current += ch;
      escaped = false;
      continue;
    }
    if (inDouble && ch === '\\') {
      current += ch;
      escaped = true;
      continue;
    }
    if (!inSingle && ch === '"') inDouble = !inDouble;
    else if (!inDouble && ch === "'") inSingle = !inSingle;
    else if (!inSingle && !inDouble) {
      if (ch === '[') depthBracket++;
      else if (ch === ']') depthBracket--;
      else if (ch === '{') depthBrace++;
      else if (ch === '}') depthBrace--;
      else if (ch === sep && depthBracket === 0 && depthBrace === 0) {
        parts.push(current.trim());
        current = '';
        continue;
      }
    }
    current += ch;
  }
  if (current.trim().length > 0) parts.push(current.trim());
  return parts;
}

function parseKeySegment(seg: string): string {
  const s = seg.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function parseValue(raw: string): TomlValue {
  const val = raw.trim();
  if (val.startsWith('"') && val.endsWith('"')) {
    return JSON.parse(val);
  }
  if (val.startsWith("'") && val.endsWith("'")) {
    return val.slice(1, -1);
  }
  if (val === 'true') return true;
  if (val === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(val)) return Number(val);
  if (val.startsWith('[') && val.endsWith(']')) {
    const inner = val.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevel(inner, ',').map(parseValue);
  }
  if (val.startsWith('{') && val.endsWith('}')) {
    const inner = val.slice(1, -1).trim();
    const obj: TomlObject = {};
    if (!inner) return obj;
    for (const pair of splitTopLevel(inner, ',')) {
      const eq = pair.indexOf('=');
      if (eq === -1) continue;
      const k = parseKeySegment(pair.slice(0, eq));
      const v = parseValue(pair.slice(eq + 1));
      obj[k] = v;
    }
    return obj;
  }
  return val;
}

export function parseSimpleToml(input: string): TomlObject {
  const root: TomlObject = {};
  let currentTable: TomlObject = root;
  const lines = input.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = stripInlineComment(lines[i]);
    if (!line) continue;

    if (line.startsWith('[') && line.endsWith(']')) {
      const pathStr = line.slice(1, -1).trim();
      const segments = splitTopLevel(pathStr, '.').map(parseKeySegment);
      let cursor: TomlObject = root;
      for (const seg of segments) {
        if (!cursor[seg] || typeof cursor[seg] !== 'object' || Array.isArray(cursor[seg])) {
          cursor[seg] = {};
        }
        cursor = cursor[seg] as TomlObject;
      }
      currentTable = cursor;
      continue;
    }

    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) {
      throw new Error(`Invalid TOML syntax on line ${i + 1}: "${line}"`);
    }
    const key = parseKeySegment(line.slice(0, eqIdx));
    let valStr = line.slice(eqIdx + 1).trim();

    // Handle multiline arrays
    while (valStr.startsWith('[') && !valStr.endsWith(']') && i + 1 < lines.length) {
      i += 1;
      const nextLine = stripInlineComment(lines[i]);
      if (nextLine) valStr += ' ' + nextLine;
    }

    currentTable[key] = parseValue(valStr);
  }

  return root;
}

function formatTomlKey(key: string): string {
  return /^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key);
}

function formatTomlValue(val: TomlValue): string {
  if (typeof val === 'string') return JSON.stringify(val);
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) {
    return `[${val.map(formatTomlValue).join(', ')}]`;
  }
  const entries = Object.entries(val).map(
    ([k, v]) => `${formatTomlKey(k)} = ${formatTomlValue(v)}`
  );
  return `{ ${entries.join(', ')} }`;
}

export function serializeCodexToml(
  servers: Record<
    string,
    {
      command?: string;
      args?: string[];
      url?: string;
      bearer_token_env_var?: string;
      env?: Record<string, string>;
      http_headers?: Record<string, string>;
      enabled?: boolean;
      tool_timeout_sec?: number;
    }
  >
): string {
  const blocks: string[] = [];

  for (const [name, srv] of Object.entries(servers)) {
    const tableKey = formatTomlKey(name);
    const lines: string[] = [`[mcp_servers.${tableKey}]`];

    if (srv.command !== undefined) lines.push(`command = ${formatTomlValue(srv.command)}`);
    if (srv.args && srv.args.length > 0) lines.push(`args = ${formatTomlValue(srv.args)}`);
    if (srv.url !== undefined) lines.push(`url = ${formatTomlValue(srv.url)}`);
    if (srv.bearer_token_env_var !== undefined) {
      lines.push(`bearer_token_env_var = ${formatTomlValue(srv.bearer_token_env_var)}`);
    }
    if (srv.enabled !== undefined) lines.push(`enabled = ${formatTomlValue(srv.enabled)}`);
    if (srv.tool_timeout_sec !== undefined) {
      lines.push(`tool_timeout_sec = ${formatTomlValue(srv.tool_timeout_sec)}`);
    }

    if (srv.http_headers && Object.keys(srv.http_headers).length > 0) {
      lines.push(`http_headers = ${formatTomlValue(srv.http_headers)}`);
    }

    if (srv.env && Object.keys(srv.env).length > 0) {
      lines.push('');
      lines.push(`[mcp_servers.${tableKey}.env]`);
      for (const [k, v] of Object.entries(srv.env)) {
        lines.push(`${formatTomlKey(k)} = ${formatTomlValue(v)}`);
      }
    }

    blocks.push(lines.join('\n'));
  }

  return blocks.join('\n\n') + (blocks.length ? '\n' : '');
}
