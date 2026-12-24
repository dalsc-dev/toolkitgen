export default {
  "slug": "cpr_metronome_bpm",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "check",
      "selector": "#practice-toggle"
    },
    {
      "type": "click",
      "selector": "#main-btn",
      "text": "Play START BEAT"
    }
  ],
  "output": "#comp-count",
  "waitMs": 800,
  "note": ""
} as const;
