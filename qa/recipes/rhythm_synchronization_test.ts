export default {
  "slug": "rhythm_synchronization_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#startBtn",
      "text": "Start Test"
    }
  ],
  "output": "#syncScore",
  "waitMs": 900,
  "note": ""
} as const;
