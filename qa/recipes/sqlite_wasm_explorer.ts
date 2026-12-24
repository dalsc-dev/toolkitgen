export default {
  "slug": "sqlite_wasm_explorer",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#query-editor",
      "value": "sample 123"
    },
    {
      "type": "file",
      "selector": "#db-file",
      "accept": ".db,.sqlite,.sqlite3"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"executeSQL()\"]",
      "text": "Execute Query"
    }
  ],
  "output": "#query-result-set",
  "waitMs": 2500,
  "note": ""
} as const;
