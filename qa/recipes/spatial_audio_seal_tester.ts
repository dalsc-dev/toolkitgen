export default {
  "slug": "spatial_audio_seal_tester",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#start-seal-btn",
      "text": "Begin Test Protocol"
    },
    {
      "type": "fill",
      "selector": "#phase-slider",
      "value": "15"
    },
    {
      "type": "click",
      "selector": "#confirm-btn",
      "text": "Lock Center & Next"
    },
    {
      "type": "click",
      "selector": "#confirm-btn",
      "text": "Lock Center & Next"
    },
    {
      "type": "click",
      "selector": "#confirm-btn",
      "text": "Lock Center & Next"
    }
  ],
  "output": "#result-screen",
  "waitMs": 500,
  "note": ""
} as const;
