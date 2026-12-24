export default {
  "slug": "speaker_water_eject_test",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": ["webaudio"],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-eject",
      "text": "Play 165 Hz Water Eject Pulse"
    }
  ],
  "output": "#eject-status",
  "waitMs": 600,
  "note": ""
} as const;
