export default {
  "slug": "beat_maker_typing",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#hidden-input",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"initAudio()\"]",
      "text": "Start Typing"
    }
  ],
  "output": "#visual-output",
  "waitMs": 900,
  "note": ""
} as const;
