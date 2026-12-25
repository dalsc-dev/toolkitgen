import { describe, expect, it } from 'vitest';
import { convertMcpConfig } from './logic';
import { MCP_CLIENT_DOCS, MCP_CLIENT_IDS } from './docs-registry';
import { parseSimpleToml } from './toml';

describe('mcp_config_converter official-doc fixtures & round-trips', () => {
  it('converts every official-doc client fixture to every other client without errors', () => {
    for (const src of MCP_CLIENT_IDS) {
      for (const dst of MCP_CLIENT_IDS) {
        if (src === dst) continue;
        const res = convertMcpConfig(MCP_CLIENT_DOCS[src].sampleConfig, src, dst);
        expect(res.ok, `${src} -> ${dst}: ${res.error || ''}`).toBe(true);
        expect(res.serverCount).toBeGreaterThanOrEqual(2);
        expect(res.output.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('round-trips Claude Code -> Codex TOML -> Claude Code cleanly', () => {
    const claudeInput = MCP_CLIENT_DOCS['claude-code'].sampleConfig;
    const toCodex = convertMcpConfig(claudeInput, 'claude-code', 'codex');
    expect(toCodex.ok).toBe(true);
    expect(toCodex.output).toContain('[mcp_servers.github-remote]');
    expect(toCodex.output).toContain('bearer_token_env_var = "GITHUB_TOKEN"');
    expect(toCodex.output).toContain('[mcp_servers.filesystem-local.env]');

    // Parse TOML directly to verify valid syntax
    const parsedToml = parseSimpleToml(toCodex.output);
    expect(parsedToml.mcp_servers).toBeTruthy();

    const backToClaude = convertMcpConfig(toCodex.output, 'codex', 'claude-code');
    expect(backToClaude.ok).toBe(true);
    const json = JSON.parse(backToClaude.output);
    expect(json.mcpServers['github-remote'].type).toBe('http');
    expect(json.mcpServers['github-remote'].headers.Authorization).toBe('Bearer ${GITHUB_TOKEN}');
    expect(json.mcpServers['filesystem-local'].command).toBe('npx');
  });

  it('warns on hardcoded API keys and Bearer tokens', () => {
    const leaky = JSON.stringify({
      mcpServers: {
        leakyServer: {
          type: 'http',
          url: 'https://mcp.example.com/mcp',
          headers: {
            Authorization: 'Bearer sk-proj-HardcodedSecretToken1234567890abcdef',
          },
        },
      },
    });
    const res = convertMcpConfig(leaky, 'claude-code', 'cursor');
    expect(res.ok).toBe(true);
    expect(res.warnings.some((w) => w.code === 'HARDCODED_SECRET')).toBe(true);
  });

  it('returns ok:false on malformed JSON without throwing', () => {
    const res = convertMcpConfig('{ broken json', 'claude-code', 'cursor');
    expect(res.ok).toBe(false);
    expect(res.error).toContain('Invalid JSON');
  });
});

describe('mcp_config_converter 10 indexable pair edge cases', () => {
  it('1. cursor-to-claude-code: converts ${env:VAR} to ${VAR} and warns on ${workspaceFolder}', () => {
    const res = convertMcpConfig(MCP_CLIENT_DOCS.cursor.sampleConfig, 'cursor', 'claude-code');
    expect(res.ok).toBe(true);
    const parsed = JSON.parse(res.output);
    expect(parsed.mcpServers['github-remote'].type).toBe('http');
    expect(parsed.mcpServers['github-remote'].headers.Authorization).toBe('Bearer ${GITHUB_TOKEN}');
    expect(res.warnings.some((w) => w.code === 'UNSUPPORTED_FIELD' && w.message.includes('${workspaceFolder}'))).toBe(true);
  });

  it('2. claude-code-to-cursor: converts ${LOG_LEVEL:-info} to ${env:LOG_LEVEL} with warning', () => {
    const res = convertMcpConfig(MCP_CLIENT_DOCS['claude-code'].sampleConfig, 'claude-code', 'cursor');
    expect(res.ok).toBe(true);
    const parsed = JSON.parse(res.output);
    expect(parsed.mcpServers['filesystem-local'].env.LOG_LEVEL).toBe('${env:LOG_LEVEL}');
    expect(res.warnings.some((w) => w.code === 'VAR_SYNTAX_CHANGED')).toBe(true);
  });

  it('3. cursor-to-vscode: renames mcpServers to servers and adds explicit transport type', () => {
    const res = convertMcpConfig(MCP_CLIENT_DOCS.cursor.sampleConfig, 'cursor', 'vscode');
    expect(res.ok).toBe(true);
    const parsed = JSON.parse(res.output);
    expect(parsed.servers['github-remote'].type).toBe('http');
    expect(parsed.servers['filesystem-local'].type).toBe('stdio');
    expect(parsed.mcpServers).toBeUndefined();
  });

  it('4. vscode-to-cursor: maps ${input:github_token} to ${env:GITHUB_TOKEN} and warns on envFile', () => {
    const withEnvFile = JSON.stringify({
      inputs: [{ id: 'github_token', type: 'promptString', password: true }],
      servers: {
        github: {
          type: 'http',
          url: 'https://api.githubcopilot.com/mcp/',
          headers: { Authorization: 'Bearer ${input:github_token}' },
        },
        local: {
          type: 'stdio',
          command: 'node',
          args: ['server.js'],
          envFile: '.env',
        },
      },
    });
    const res = convertMcpConfig(withEnvFile, 'vscode', 'cursor');
    expect(res.ok).toBe(true);
    const parsed = JSON.parse(res.output);
    expect(parsed.mcpServers.github.headers.Authorization).toBe('Bearer ${env:GITHUB_TOKEN}');
    expect(res.warnings.some((w) => w.code === 'VAR_SYNTAX_CHANGED')).toBe(true);
    expect(res.warnings.some((w) => w.code === 'UNSUPPORTED_FIELD' && w.message.includes('envFile'))).toBe(true);
  });

  it('5. claude-code-to-vscode: rewrites ${GITHUB_TOKEN} to ${env:GITHUB_TOKEN} under servers', () => {
    const res = convertMcpConfig(MCP_CLIENT_DOCS['claude-code'].sampleConfig, 'claude-code', 'vscode');
    expect(res.ok).toBe(true);
    const parsed = JSON.parse(res.output);
    expect(parsed.servers['github-remote'].headers.Authorization).toBe('Bearer ${env:GITHUB_TOKEN}');
  });

  it('6. vscode-to-claude-code: rewrites ${input:github_token} to ${GITHUB_TOKEN} under mcpServers', () => {
    const res = convertMcpConfig(MCP_CLIENT_DOCS.vscode.sampleConfig, 'vscode', 'claude-code');
    expect(res.ok).toBe(true);
    const parsed = JSON.parse(res.output);
    expect(parsed.mcpServers['github-remote'].headers.Authorization).toBe('Bearer ${GITHUB_TOKEN}');
  });

  it('7. claude-code-to-codex: extracts Authorization Bearer env var into bearer_token_env_var', () => {
    const res = convertMcpConfig(MCP_CLIENT_DOCS['claude-code'].sampleConfig, 'claude-code', 'codex');
    expect(res.ok).toBe(true);
    expect(res.output).toContain('bearer_token_env_var = "GITHUB_TOKEN"');
  });

  it('8. cursor-to-codex: handles dotted server names with TOML quoting and extracts bearer_token_env_var', () => {
    const dotted = JSON.stringify({
      mcpServers: {
        'acme.docs': {
          url: 'https://docs.acme.io/mcp',
          headers: { Authorization: 'Bearer ${env:ACME_PAT}' },
        },
      },
    });
    const res = convertMcpConfig(dotted, 'cursor', 'codex');
    expect(res.ok).toBe(true);
    expect(res.output).toContain('[mcp_servers."acme.docs"]');
    expect(res.output).toContain('bearer_token_env_var = "ACME_PAT"');
  });

  it('9. claude-code-to-gemini-cli: maps type http to httpUrl and type sse to url', () => {
    const both = JSON.stringify({
      mcpServers: {
        streamSrv: { type: 'http', url: 'https://api.example.com/mcp' },
        sseSrv: { type: 'sse', url: 'https://legacy.example.com/sse' },
      },
    });
    const res = convertMcpConfig(both, 'claude-code', 'gemini-cli');
    expect(res.ok).toBe(true);
    const parsed = JSON.parse(res.output);
    expect(parsed.mcpServers.streamSrv.httpUrl).toBe('https://api.example.com/mcp');
    expect(parsed.mcpServers.streamSrv.url).toBeUndefined();
    expect(parsed.mcpServers.sseSrv.url).toBe('https://legacy.example.com/sse');
  });

  it('10. claude-code-to-opencode: merges command+args into array, renames env to environment, uses {env:VAR}', () => {
    const res = convertMcpConfig(MCP_CLIENT_DOCS['claude-code'].sampleConfig, 'claude-code', 'opencode');
    expect(res.ok).toBe(true);
    const parsed = JSON.parse(res.output);
    const local = parsed.mcp.servers['filesystem-local'];
    const remote = parsed.mcp.servers['github-remote'];
    expect(local.type).toBe('local');
    expect(local.command).toEqual(['npx', '-y', '@modelcontextprotocol/server-filesystem', './src']);
    expect(local.environment.LOG_LEVEL).toBe('{env:LOG_LEVEL}');
    expect(local.enabled).toBeUndefined();
    expect(remote.type).toBe('remote');
    expect(remote.headers.Authorization).toBe('Bearer {env:GITHUB_TOKEN}');
    expect(remote.enabled).toBeUndefined();

    // Also verifies deprecated v1 direct mcp.<serverName> parses cleanly on input
    const legacyV1 = JSON.stringify({
      mcp: {
        legacySrv: {
          type: 'local',
          command: ['npx', '-y', 'legacy-mcp'],
          environment: { KEY: '{env:MY_KEY}' },
          enabled: false,
        },
      },
    });
    const migrated = convertMcpConfig(legacyV1, 'opencode', 'opencode');
    expect(migrated.ok).toBe(true);
    const migratedJson = JSON.parse(migrated.output);
    expect(migratedJson.mcp.servers.legacySrv.disabled).toBe(true);
    expect(migratedJson.mcp.servers.legacySrv.enabled).toBeUndefined();
  });
});
