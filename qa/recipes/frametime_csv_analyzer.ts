export default {
  "slug": "frametime_csv_analyzer",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#ft-file-input",
      "accept": ".csv,text/csv"
    }
  ],
  "output": "#ft-results-stage",
  "waitMs": 2500,
  "note": ""
} as const;
