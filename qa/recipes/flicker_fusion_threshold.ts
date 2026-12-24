export default {
  "slug": "flicker_fusion_threshold",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-start-cff",
      "text": "Start Test"
    },
    {
      "type": "click",
      "selector": "#btn-flicker",
      "text": "I See Flicker (+3 Hz)"
    }
  ],
  "output": "#results-summary",
  "waitMs": 500,
  "note": ""
} as const;
