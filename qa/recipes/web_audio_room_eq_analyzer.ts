export default {
  "slug": "web_audio_room_eq_analyzer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#rm-len",
      "value": "16"
    },
    {
      "type": "fill",
      "selector": "#rm-wid",
      "value": "16"
    },
    {
      "type": "click",
      "selector": "#rm-unit-m",
      "text": "Meters"
    }
  ],
  "output": "#rm-chart",
  "waitMs": 900,
  "note": ""
} as const;
