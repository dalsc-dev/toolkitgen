export default {
  "slug": "text_token_reducer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#tr-input",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#tr-calls",
      "value": "4"
    },
    {
      "type": "check",
      "selector": "#tr-opt-ws"
    },
    {
      "type": "select",
      "selector": "#tr-model",
      "value": "gemini-pro"
    },
    {
      "type": "click",
      "selector": "#tr-sample-prompt",
      "text": "Verbose Prompt"
    }
  ],
  "output": "#tr-output",
  "waitMs": 900,
  "note": ""
} as const;
