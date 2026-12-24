export default {
  "slug": "screenshot_secret_scanner",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": ["canvas"],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-load-demo-env",
      "text": "Insert Demo Env Leak"
    },
    {
      "type": "click",
      "selector": "#btn-sample-secret-shot",
      "text": "Load Demo Screenshot"
    }
  ],
  "output": "#sec-secret-results",
  "waitMs": 500,
  "note": ""
} as const;
