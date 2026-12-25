export type McpClientId =
  | 'claude-code'
  | 'cursor'
  | 'vscode'
  | 'gemini-cli'
  | 'codex'
  | 'opencode';

export interface McpClientDocSpec {
  id: McpClientId;
  name: string;
  shortName: string;
  configPath: string;
  globalPath: string;
  format: 'json' | 'toml';
  rootKey: string;
  varSyntax: string;
  transports: string;
  officialDocUrl: string;
  docSection: string;
  verifiedDate: string;
  notes: string;
  sampleConfig: string;
}

export const MCP_CLIENT_DOCS: Record<McpClientId, McpClientDocSpec> = {
  'claude-code': {
    id: 'claude-code',
    name: 'Claude Code',
    shortName: 'Claude Code',
    configPath: '.mcp.json',
    globalPath: '~/.claude.json',
    format: 'json',
    rootKey: 'mcpServers',
    varSyntax: '${VAR} and ${VAR:-default}',
    transports: 'type: "stdio" | "http" | "sse"',
    officialDocUrl: 'https://code.claude.com/docs/en/mcp',
    docSection: 'Claude Code MCP Docs (Project .mcp.json & Env Expansion)',
    verifiedDate: '2026-12-25',
    notes: 'Requires explicit type: "http" or "sse" for remote URL entries; supports ${VAR} and ${VAR:-default} in command, args, env, url, and headers.',
    sampleConfig: `{
  "mcpServers": {
    "github-remote": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer \${GITHUB_TOKEN}"
      }
    },
    "filesystem-local": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./src"],
      "env": {
        "LOG_LEVEL": "\${LOG_LEVEL:-info}"
      }
    }
  }
}`,
  },
  cursor: {
    id: 'cursor',
    name: 'Cursor',
    shortName: 'Cursor',
    configPath: '.cursor/mcp.json',
    globalPath: '~/.cursor/mcp.json',
    format: 'json',
    rootKey: 'mcpServers',
    varSyntax: '${env:NAME}, ${workspaceFolder}, ${userHome}',
    transports: 'stdio (command/args) and remote (url/headers)',
    officialDocUrl: 'https://docs.cursor.com/context/model-context-protocol',
    docSection: 'Cursor MCP Documentation (.cursor/mcp.json)',
    verifiedDate: '2026-12-25',
    notes: 'Uses mcpServers root key; remote servers use url + headers without requiring an explicit type field. Does not support ${VAR:-default} fallback syntax.',
    sampleConfig: `{
  "mcpServers": {
    "github-remote": {
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer \${env:GITHUB_TOKEN}"
      }
    },
    "filesystem-local": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "\${workspaceFolder}/src"],
      "env": {
        "API_KEY": "\${env:MY_API_KEY}"
      }
    }
  }
}`,
  },
  vscode: {
    id: 'vscode',
    name: 'VS Code',
    shortName: 'VS Code',
    configPath: '.vscode/mcp.json',
    globalPath: 'User Profile mcp.json',
    format: 'json',
    rootKey: 'servers',
    varSyntax: '${env:NAME}, ${input:id}, ${workspaceFolder}',
    transports: 'type: "stdio" | "http" | "sse" (plus envFile)',
    officialDocUrl: 'https://code.visualstudio.com/docs/copilot/customization/mcp-servers',
    docSection: 'VS Code Copilot MCP Servers (.vscode/mcp.json)',
    verifiedDate: '2026-12-25',
    notes: 'Uses top-level servers key (not mcpServers) plus optional inputs array for interactive promptString secrets and envFile for .env loading.',
    sampleConfig: `{
  "inputs": [
    {
      "id": "github_token",
      "type": "promptString",
      "description": "GitHub Personal Access Token",
      "password": true
    }
  ],
  "servers": {
    "github-remote": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer \${input:github_token}"
      }
    },
    "filesystem-local": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./src"],
      "env": {
        "LOG_LEVEL": "\${env:LOG_LEVEL}"
      }
    }
  }
}`,
  },
  'gemini-cli': {
    id: 'gemini-cli',
    name: 'Gemini CLI',
    shortName: 'Gemini CLI',
    configPath: '.gemini/settings.json',
    globalPath: '~/.gemini/settings.json',
    format: 'json',
    rootKey: 'mcpServers',
    varSyntax: '${VAR} or $VAR',
    transports: 'httpUrl (Streamable HTTP), url (SSE), command/args (stdio)',
    officialDocUrl: 'https://geminicli.com/docs/tools/mcp-server/',
    docSection: 'Gemini CLI MCP Server Configuration (settings.json)',
    verifiedDate: '2026-12-25',
    notes: 'Distinguishes Streamable HTTP (httpUrl, highest precedence) from legacy SSE (url, second precedence). Supports timeout in milliseconds.',
    sampleConfig: `{
  "mcpServers": {
    "github-remote": {
      "httpUrl": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer \${GITHUB_TOKEN}"
      },
      "timeout": 15000
    },
    "filesystem-local": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./src"],
      "env": {
        "LOG_LEVEL": "\${LOG_LEVEL}"
      }
    }
  }
}`,
  },
  codex: {
    id: 'codex',
    name: 'OpenAI Codex',
    shortName: 'Codex',
    configPath: '.codex/config.toml',
    globalPath: '~/.codex/config.toml',
    format: 'toml',
    rootKey: '[mcp_servers.<name>]',
    varSyntax: 'bearer_token_env_var = "ENV_NAME" (no ${VAR} in url)',
    transports: 'Streamable HTTP (url) and stdio (command/args)',
    officialDocUrl: 'https://developers.openai.com/codex/mcp/',
    docSection: 'OpenAI Codex CLI & IDE MCP Configuration (config.toml)',
    verifiedDate: '2026-12-25',
    notes: 'Uses TOML tables [mcp_servers.<name>] and [mcp_servers.<name>.env]. Remote Bearer auth uses bearer_token_env_var instead of interpolated Authorization headers.',
    sampleConfig: `[mcp_servers.github-remote]
url = "https://api.githubcopilot.com/mcp/"
bearer_token_env_var = "GITHUB_TOKEN"

[mcp_servers.filesystem-local]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-filesystem", "./src"]

[mcp_servers.filesystem-local.env]
LOG_LEVEL = "info"`,
  },
  opencode: {
    id: 'opencode',
    name: 'OpenCode',
    shortName: 'OpenCode',
    configPath: 'opencode.json',
    globalPath: '~/.config/opencode/opencode.json',
    format: 'json',
    rootKey: 'mcp.servers',
    varSyntax: '{env:NAME} (single braces, no $)',
    transports: 'type: "local" (command: string[], environment) | "remote" (url, headers)',
    officialDocUrl: 'https://opencode.ai/docs/mcp-servers/',
    docSection: 'OpenCode MCP Servers (opencode.json)',
    verifiedDate: '2026-12-25',
    notes: 'Current opencode.ai/config.json schema uses mcp.servers.<name> (direct mcp.<name> is deprecated, though still parsed on input). Combines executable and args into command string[], renames env to environment, uses disabled: true (not enabled), and {env:NAME} without $.',
    sampleConfig: `{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "github-remote": {
        "type": "remote",
        "url": "https://api.githubcopilot.com/mcp/",
        "headers": {
          "Authorization": "Bearer {env:GITHUB_TOKEN}"
        }
      },
      "filesystem-local": {
        "type": "local",
        "command": ["npx", "-y", "@modelcontextprotocol/server-filesystem", "./src"],
        "environment": {
          "LOG_LEVEL": "{env:LOG_LEVEL}"
        }
      }
    }
  }
}`,
  },
};

export const MCP_CLIENT_IDS: McpClientId[] = [
  'claude-code',
  'cursor',
  'vscode',
  'gemini-cli',
  'codex',
  'opencode',
];
