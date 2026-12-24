export default {
  "slug": "wiki_speed_racer",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-hint",
      "text": "Hint"
    }
  ],
  "output": "#status-ping",
  "waitMs": 900,
  "note": ""
} as const;
