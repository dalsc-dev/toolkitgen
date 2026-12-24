export default {
  "slug": "contrast_sensitivity_function",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#csf-start-btn",
      "text": "Begin Analysis (8 Trials)"
    }
  ],
  "output": "#csf-results-screen",
  "waitMs": 900,
  "note": ""
} as const;
