export default {
  "slug": "har_sanitizer_viewer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#har-file-input",
      "accept": ".har,application/json"
    }
  ],
  "output": "#har-total-reqs",
  "waitMs": 2500,
  "note": ""
} as const;
