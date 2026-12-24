export default {
  "slug": "keyboard_latency_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"resetStats()\"]",
      "text": "Purge Data Buffer"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
