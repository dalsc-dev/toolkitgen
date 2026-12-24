export default {
  "slug": "voice_pitch_monitor",
  "tier": "A",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#pause-btn",
      "text": "Pause Analysis Freeze Graph"
    }
  ],
  "output": "#status-text",
  "waitMs": 1500,
  "note": ""
} as const;
