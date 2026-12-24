export default {
  "slug": "screen_reader_sim",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#tts-input",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#rate",
      "value": "2"
    },
    {
      "type": "fill",
      "selector": "#pitch",
      "value": "1"
    },
    {
      "type": "click",
      "selector": "#play-btn",
      "text": "Initialize"
    }
  ],
  "output": "#rate-val",
  "waitMs": 900,
  "note": ""
} as const;
