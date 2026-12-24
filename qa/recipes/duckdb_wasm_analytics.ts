export default {
  "slug": "duckdb_wasm_analytics",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#duckdb-sql-input",
      "value": "sample 123"
    },
    {
      "type": "file",
      "selector": "#duckdb-file-input",
      "accept": ".csv,.parquet"
    },
    {
      "type": "click",
      "selector": "#duckdb-run-btn",
      "text": "Run Query"
    }
  ],
  "output": null,
  "waitMs": 2500,
  "note": ""
} as const;
