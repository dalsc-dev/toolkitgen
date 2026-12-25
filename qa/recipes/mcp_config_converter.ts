export default {
  "slug": "mcp_config_converter",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": ["clipboard"],
  "steps": [
    {
      "type": "select",
      "selector": "#mcp-target-select",
      "value": "codex"
    }
  ],
  "output": "#mcp-output-area",
  "waitMs": 500,
  "note": ""
} as const;
