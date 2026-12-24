export default {
  "slug": "nkey_rollover_tester",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"resetPeak()\"]",
      "text": "Flush Peak Memory"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
