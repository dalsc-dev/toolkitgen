export default {
  "slug": "tv_gaming_capability_checker",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#tv-res-select",
      "value": "2560x1440"
    }
  ],
  "output": "#tv-bandwidth-result",
  "waitMs": 900,
  "note": ""
} as const;
