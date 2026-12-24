export default {
  "slug": "hand_tremor_stability",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"startTracking()\"]",
      "text": "Start Test"
    }
  ],
  "output": "#results-screen",
  "waitMs": 900,
  "note": ""
} as const;
