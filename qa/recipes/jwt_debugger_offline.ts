export default {
  "slug": "jwt_debugger_offline",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#jwt-input",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#secret-key",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"pasteToken()\"]",
      "text": "Paste from Clipboard"
    }
  ],
  "output": "#results-area",
  "waitMs": 900,
  "note": ""
} as const;
