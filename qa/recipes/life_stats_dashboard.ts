export default {
  "slug": "life_stats_dashboard",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#dob-input",
      "value": "2026-01-15"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"calculateLifeStats()\"]",
      "text": "Generate My Dashboard"
    }
  ],
  "output": "#results-screen",
  "waitMs": 900,
  "note": ""
} as const;
